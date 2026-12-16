import Link from "next/link";
import { DealForm } from "@/components/deal-form";
import { formatPrice } from "@/lib/format";
import { expireDeals } from "@/modules/offers";
import { offersFor } from "@/modules/offers/http";
import { requireUser } from "@/server/auth/access";

const labels = {
  PENDING_SELLER: "Ждёт ответа продавца", COUNTERED: "Встречная цена", ACCEPTED: "В резерве",
  REJECTED: "Отклонено", CANCELLED: "Снято", EXPIRED: "Срок истёк", COMPLETED: "Куплено",
};

export default async function Offers({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser("/offers");
  const incoming = (await searchParams).tab !== "outgoing";
  await expireDeals();
  const offers = await offersFor(user.id, incoming);
  return <main className="mx-auto max-w-4xl px-5 py-12">
    <h1 className="text-4xl font-semibold uppercase tracking-tight">Мои торги</h1>
    <nav className="mt-8 flex gap-6 border-b border-black/15 text-sm">
      {["Входящие", "Исходящие"].map((name,i) => <Link key={name} href={i ? "/offers?tab=outgoing" : "/offers"}
        className={"pb-3 " + (incoming === !i ? "border-b-2 font-semibold" : "text-black/55")}>{name}</Link>)}
    </nav>
    {!offers.length && <p className="py-12 text-black/60">Здесь появятся {incoming ? "предложения покупателей" : "ваши предложения продавцам"}.</p>}
    {offers.map(o => {
      const active = ["PENDING_SELLER", "COUNTERED", "ACCEPTED"].includes(o.status);
      const deadline = o.reservation?.expiresAt ?? o.expiresAt;
      return <article key={o.id} className="space-y-3 border-b border-black/15 py-6 text-sm">
        <div className="flex flex-wrap justify-between gap-3">
          <Link className="text-lg font-semibold hover:underline" href={"/listings/" + o.listingId}>{o.listing.title}</Link>
          <span className="bg-[#efede8] px-3 py-2 text-xs">{labels[o.status]}</span>
        </div>
        <p>{incoming ? o.buyer.name : o.listing.seller.name} · Попытка {o.attemptNumber} из 3 · Цена лота {formatPrice(Number(o.listing.price))}</p>
        <p className="font-semibold">Предложение {formatPrice(Number(o.proposedPrice))}{o.counterPrice && " → " + formatPrice(Number(o.counterPrice))}</p>
        {active && <p className="text-black/60">{o.reservation ? "Резерв" : "Ответ"} до {deadline.toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })} МСК</p>}
        {((incoming && o.status === "PENDING_SELLER") || (!incoming && o.status === "COUNTERED")) &&
          <DealForm mode={incoming ? "seller" : "buyer"} listingId={o.listingId} offerId={o.id} price={Number(o.listing.price)} minimum={Number(o.proposedPrice)+1} />}
        {!incoming && o.status === "ACCEPTED" && <Link className="inline-block bg-black px-5 py-3 text-white" href={"/listings/" + o.listingId}>Купить за {formatPrice(Number(o.reservation?.price))}</Link>}
      </article>;
    })}
  </main>;
}
