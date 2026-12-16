import Link from "next/link";
import { db } from "@/server/db";
import { auth } from "@/server/auth";
import { formatDate } from "@/lib/format";
import { reviewsFor } from "@/modules/offers/http";
import { DealForm } from "./deal-form";
import { AddToCartButton } from "./add-to-cart-button";

export async function LotDeal({ id, price, sellerId, status }: { id: string; price: number; sellerId: string; status: string }) {
  const user = (await auth())?.user;
  const path = "/listings/" + id;
  if (status === "SOLD") return <p className="mt-5 font-semibold">Продано</p>;
  if (status === "RESERVED") {
    const hold = user && await db.reservation.findFirst({ where: { listingId: id, buyerId: user.id, status: "ACTIVE", expiresAt: { gt: new Date() } } });
    return hold ? <><p className="mt-5">Ваш резерв до {hold.expiresAt.toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })} МСК</p>
      <DealForm mode="buy" listingId={id} reservationId={hold.id} price={Number(hold.price)} /></> : <p className="mt-5">Товар в резерве</p>;
  }
  if (!user) return <Link href={"/login?callbackUrl=" + encodeURIComponent(path)} className="mt-5 block bg-black px-4 py-4 text-center text-sm text-white">Войти для покупки или торга</Link>;
  if (user.id === sellerId) return <Link className="mt-5 block underline" href="/offers">Посмотреть входящие предложения</Link>;
  const last = await db.offer.findFirst({ where: { listingId: id, buyerId: user.id }, orderBy: { attemptNumber: "desc" } });
  const min = Math.max(Math.ceil(price * 7 / 10), Number(last?.proposedPrice ?? 0) + 1);
  const pending = last && ["PENDING_SELLER", "COUNTERED"].includes(last.status) && last.expiresAt > new Date();
  return <>
    <AddToCartButton listingId={id} />
    <DealForm listingId={id} price={price} mode="buy" />
    {pending ? <Link className="mt-4 block underline" href="/offers?tab=outgoing">Перейти к предложению</Link> :
      min > price || last?.attemptNumber === 3 ? <p className="mt-3 text-sm">Новых попыток торга нет.</p> :
      <><DealForm listingId={id} price={price} minimum={min} mode="offer" />
      <p className="mt-2 text-xs text-black/60">Осталось попыток: {3 - (last?.attemptNumber ?? 0)}. После согласования цены резерв действует 24 часа.</p></>}
  </>;
}

export async function LotReviews({ id }: { id: string }) {
  const user = (await auth())?.user;
  const reviews = await reviewsFor({ listingId: id });
  const eligible = user && await db.order.findFirst({ where: { listingId: id, buyerId: user.id, status: "COMPLETED", review: null } });
  return <section id="reviews" className="mt-10 border-t border-black/15 py-8">
    <h2 className="text-xl font-semibold">Отзывы о товаре · {reviews.length}</h2>
    {eligible && <DealForm mode="review" listingId={id} />}
    {!reviews.length && !eligible && <p className="mt-3 text-sm text-black/55">Пока нет отзывов. Оставить отзыв можно после покупки.</p>}
    {reviews.map(r => <article key={r.id} className="mt-5 space-y-2">
      <p className="text-sm font-semibold">{r.author.name} · {formatDate(r.createdAt)}</p>
      <span aria-label={r.rating + " из 5"} className="text-amber-700">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</span>
      <p className="whitespace-pre-wrap break-words text-sm leading-6">{r.text}</p>
    </article>)}
  </section>;
}
