import Link from "next/link";
import { requireUser } from "@/server/auth/access";
import { formatDate, formatPrice } from "@/lib/format";
import { db } from "@/server/db";

export async function DealHistory({ section }: { section: "purchases" | "sales" | "reviews" }) {
  const { id } = await requireUser("/" + section);
  const selling = section === "sales";
  const orders = await db.order.findMany({
    where: { status: "COMPLETED", ...(selling ? { sellerId: id } : { buyerId: id }) },
    include: { listing: { select: { title: true } }, review: true },
    orderBy: { completedAt: "desc" },
  });
  return <main className="mx-auto max-w-4xl px-5 py-12">
    <h1 className="text-3xl font-semibold uppercase">{{ sales: "Продажи", purchases: "Покупки", reviews: "Мои отзывы" }[section]}</h1>
    {!orders.length && <p className="mt-8 text-black/60">Завершённых сделок пока нет.</p>}
    {orders.map(o => <article key={o.id} className="space-y-3 border-b border-black/15 py-6">
      <Link className="font-semibold hover:underline" href={"/listings/" + o.listingId}>{o.listing.title}</Link>
      <p className="text-sm">{formatDate(o.completedAt ?? o.createdAt)} · {formatPrice(Number(o.finalPrice))} · Завершено</p>
      {o.review ? !o.review.isHidden && <p className="break-words text-sm">{o.review.rating} ★ · {o.review.text}</p> :
        !selling && <Link className="inline-block text-sm underline" href={"/listings/" + o.listingId + "#reviews"}>Оставить отзыв</Link>}
    </article>)}
  </main>;
}
