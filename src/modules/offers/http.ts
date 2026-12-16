import { z } from "zod";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { checkoutCart, DealError, expireDeals, transact, type Operation } from "./index";

const input = z.object({
  listingId: z.string().min(1).max(100),
  price: z.number().int().positive().max(100000000).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  text: z.string().trim().max(1000).optional(),
  reservationId: z.string().max(100).optional(),
});

const cartInput = z.object({
  items: z.array(input.pick({ listingId: true, reservationId: true, price: true }).required({ price: true })).min(1),
});

export async function submit(request: Request, op: Operation, offerId?: string) {
  const user = (await auth())?.user;
  if (!user?.id) return Response.json({ error: "Войдите в аккаунт" }, { status: 401 });
  const payload = await request.json().catch(() => null);
  const result = op === "buy" && payload?.items ? cartInput.safeParse(payload) : input.safeParse(payload);
  if (!result.success || !request.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "Проверьте поля" }, { status: 400 });
  try {
    if ("items" in result.data) return Response.json({ ids: await checkoutCart(user.id, result.data.items) });
    const id = await transact(user.id, op, { ...result.data, offerId });
    return Response.json({ id });
  } catch (e) {
    if (e instanceof DealError) return Response.json({ error: e.message }, { status: 409 });
    throw e;
  }
}

export function offersFor(id: string, incoming: boolean) {
  return db.offer.findMany({
    where: incoming ? { listing: { sellerId: id } } : { buyerId: id },
    include: { listing: { select: { title: true, price: true, seller: { select: { name: true } } } },
      buyer: { select: { name: true } }, reservation: { select: { expiresAt: true, price: true } } },
    orderBy: { updatedAt: "desc" },
  });
}

export async function offersResponse(incoming: boolean) {
  const user = (await auth())?.user;
  if (!user?.id) return new Response(null, { status: 401 });
  await expireDeals();
  return Response.json(await offersFor(user.id, incoming));
}

export function reviewsFor(where: { listingId: string } | { targetSellerId: string }) {
  return db.review.findMany({ where: { ...where, isHidden: false }, orderBy: { createdAt: "desc" },
    select: { id: true, rating: true, text: true, createdAt: true, author: { select: { name: true } } } });
}
