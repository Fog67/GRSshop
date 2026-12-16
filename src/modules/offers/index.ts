import type { OfferStatus, Prisma } from "@prisma/client";
import { db } from "@/server/db";

const hour = 3600000;
const pending: OfferStatus[] = ["PENDING_SELLER", "COUNTERED"];
export class DealError extends Error {}

export async function expireDeals() {
  const now = new Date();
  const expired = await db.reservation.findMany({
    where: { status: "ACTIVE", expiresAt: { lte: now } }, select: { listingId: true },
  });
  for (const { listingId } of expired) {
    await db.$transaction(async tx => {
      await lockListing(tx, listingId);
      await release(tx, listingId, now);
    });
  }
  await db.offer.updateMany({
    where: { status: { in: pending }, expiresAt: { lte: now } }, data: { status: "EXPIRED" },
  });
}

async function lockListing(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT id FROM "Listing" WHERE id = ${id} FOR UPDATE`;
}

async function release(tx: Prisma.TransactionClient, listingId: string, now: Date) {
  const stale = await tx.reservation.findFirst({
    where: { listingId, status: "ACTIVE", expiresAt: { lte: now } },
  });
  if (!stale) return;
  await tx.reservation.update({ where: { id: stale.id }, data: { status: "EXPIRED" } });
  if (stale.offerId) await tx.offer.update({ where: { id: stale.offerId }, data: { status: "EXPIRED" } });
  await tx.listing.updateMany({ where: { id: listingId, status: "RESERVED" }, data: { status: "PUBLISHED" } });
}

export type Operation = "offer" | "accept" | "reject" | "counter" | "agree" | "decline" | "buy" | "review";
type Input = { listingId: string; offerId?: string; price?: number; rating?: number; text?: string; reservationId?: string };

export function transact(actorId: string, op: Operation, input: Input) {
  return db.$transaction(tx => applyDeal(tx, actorId, op, input), { timeout: 20000 });
}

export function checkoutCart(actorId: string, items: Input[]) {
  return db.$transaction(async tx => {
    const ids = items.map(item => item.listingId);
    const count = await tx.cartItem.count({
      where: { cart: { userId: actorId }, listingId: { in: ids } },
    });
    if (!items.length || count !== items.length) throw new DealError("Корзина изменилась. Обновите страницу.");
    const orders = [];
    // Lock overlapping carts in the same order to avoid deadlocks.
    const sorted = [...items].sort((a, b) => a.listingId.localeCompare(b.listingId));
    for (const item of sorted) {
      orders.push(await applyDeal(tx, actorId, "buy", item));
    }
    return orders;
  }, { timeout: 30000 });
}

async function applyDeal(tx: Prisma.TransactionClient, actorId: string, op: Operation, input: Input) {
  const { listingId, offerId, price = 0, rating = 0, text = "" } = input;
  await lockListing(tx, listingId);
  const now = new Date();
  await release(tx, listingId, now);
  const lot = await tx.listing.findUnique({ where: { id: listingId } });
  if (!lot) throw new DealError("Лот не найден");
  const sellerId = lot.sellerId;
  const full = Number(lot.price);
  const buyerId = actorId;
  const audit = (action: string) => tx.auditLog.create({ data: { actorId, action, entityType: "Listing", entityId: listingId } });

  if (op === "review") {
    const order = await tx.order.findFirst({ where: { buyerId, listingId, status: "COMPLETED" } });
    if (!order || buyerId === sellerId) throw new DealError("Отзыв доступен только после покупки");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !text.trim() || text.length > 1000)
      throw new DealError("Выберите оценку и напишите отзыв до 1000 символов");
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${sellerId} FOR UPDATE`;
    if (await tx.review.findFirst({ where: { listingId, authorId: actorId } })) throw new DealError("Отзыв уже опубликован");
    const review = await tx.review.create({ data: { orderId: order.id, listingId, authorId: actorId, targetSellerId: sellerId, rating, text: text.trim() } });
    const stats = await tx.review.aggregate({ where: { targetSellerId: sellerId, isHidden: false }, _avg: { rating: true }, _count: true });
    await tx.sellerProfile.update({ where: { userId: sellerId }, data: { rating: stats._avg.rating!, ratingsCount: stats._count } });
    await audit("REVIEW_CREATED");
    return review.id;
  }

  if (op === "buy") {
    const hold = await tx.reservation.findFirst({ where: { listingId, status: "ACTIVE" } });
    if (sellerId === buyerId || (hold ? lot.status !== "RESERVED" || hold.buyerId !== buyerId : lot.status !== "PUBLISHED"))
      throw new DealError("Товар недоступен для покупки");
    const finalPrice = hold ? Number(hold.price) : full;
    if (price !== finalPrice || input.reservationId !== hold?.id) throw new DealError("Цена или резерв изменились. Обновите страницу.");
    if (hold) {
      await tx.reservation.update({ where: { id: hold.id }, data: { status: "CONVERTED" } });
      if (hold.offerId) await tx.offer.update({ where: { id: hold.offerId }, data: { status: "COMPLETED" } });
    }
    await tx.listing.update({ where: { id: listingId }, data: { status: "SOLD" } });
    await tx.offer.updateMany({ where: { listingId, status: { in: pending } }, data: { status: "CANCELLED" } });
    await tx.cartItem.deleteMany({ where: { listingId } });
    const order = await tx.order.create({ data: {
      buyerId, sellerId, listingId, reservationId: hold?.id, finalPrice, platformFee: 0, sellerPayout: finalPrice,
      status: "COMPLETED", completedAt: now, events: { create: { actorId, toStatus: "COMPLETED" } },
    } });
    await audit("ORDER_COMPLETED");
    return order.id;
  }

  if (lot.status !== "PUBLISHED") throw new DealError("Лот уже недоступен");
  const minimum = Math.ceil(full * 7 / 10);
  if (op === "offer") {
    if (sellerId === actorId) throw new DealError("Это ваш товар");
    const last = await tx.offer.findFirst({ where: { buyerId, listingId }, orderBy: { attemptNumber: "desc" } });
    if (last && pending.includes(last.status) && last.expiresAt > now) throw new DealError("Дождитесь ответа на текущее предложение");
    const attemptNumber = (last?.attemptNumber ?? 0) + 1;
    if (attemptNumber > 3) throw new DealError("Использованы все три попытки");
    if (price < minimum || price > full || price <= Number(last?.proposedPrice ?? 0))
      throw new DealError("Предложите от 70% до 100% цены и больше предыдущей суммы");
    const offer = await tx.offer.create({ data: {
      listingId, buyerId, attemptNumber, proposedPrice: price, status: "PENDING_SELLER",
      expiresAt: new Date(+now + 72 * hour), events: { create: { actorId, type: "CREATED", price } },
    } });
    await audit("OFFER_CREATED");
    return offer.id;
  }
  const offer = offerId && await tx.offer.findUnique({ where: { id: offerId } });
  const buyerReply = op === "agree" || op === "decline";
  if (!offer || offer.listingId !== listingId || offer.expiresAt <= now ||
      (buyerReply ? actorId !== offer.buyerId || offer.status !== "COUNTERED" : actorId !== sellerId || offer.status !== "PENDING_SELLER"))
    throw new DealError("Предложение уже недоступно");
  const amount = Number(buyerReply ? offer.counterPrice : offer.proposedPrice);
  if (op === "counter" && (price <= amount || price > full)) throw new DealError("Встречная цена должна быть выше предложения и не выше стоимости лота");
  const accepted = op === "agree" || op === "accept";
  const type = ({ agree: "COUNTER_ACCEPTED", decline: "COUNTER_DECLINED", counter: "COUNTERED", accept: "ACCEPTED", reject: "REJECTED" } as const)[op];
  await tx.offer.update({ where: { id: offer.id }, data: {
    status: accepted ? "ACCEPTED" : op === "counter" ? "COUNTERED" : "REJECTED",
    ...(op === "counter" && { counterPrice: price, expiresAt: new Date(+now + 72 * hour) }),
    events: { create: { actorId, type, price: op === "counter" ? price : amount } },
  } });
  if (accepted) {
    await tx.listing.update({ where: { id: listingId }, data: { status: "RESERVED" } });
    await tx.reservation.create({ data: { listingId, buyerId: offer.buyerId, offerId: offer.id, price: amount, expiresAt: new Date(+now + 24 * hour) } });
    await tx.offer.updateMany({ where: { listingId, status: { in: pending } }, data: { status: "CANCELLED" } });
  }
  await audit("OFFER_" + type);
  return offer.id;
}
