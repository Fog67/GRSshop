import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { SubmitButton } from "@/components/submit-button";
import { authenticityLabels, formatDate, formatPrice, listingStatusLabels } from "@/lib/format";
import { updateListingStatusAction } from "@/modules/admin/actions";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Управление лотами" };

export default async function AdminListingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const status = typeof params.status === "string" && Object.keys(listingStatusLabels).includes(params.status) ? params.status as Prisma.ListingScalarWhereInput["status"] : undefined;
  const where: Prisma.ListingWhereInput = {
    status,
    ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { brand: { name: { contains: q, mode: "insensitive" } } }, { seller: { email: { contains: q, mode: "insensitive" } } }] } : {}),
  };
  const listings = await db.listing.findMany({
    where,
    include: { brand: true, seller: { select: { name: true, email: true } }, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Управление каталогом</p>
      <h1 className="mt-2 text-3xl font-semibold uppercase tracking-[-0.04em] sm:text-4xl">Лоты</h1>
      <form className="mt-7 flex flex-col gap-3 border border-black/10 bg-white p-4 sm:flex-row" action="/admin/listings">
        <input type="search" name="q" defaultValue={q} placeholder="Название, бренд или email продавца" aria-label="Поиск лотов" className="min-w-0 flex-1 border border-black/15 px-3 py-2.5 text-sm outline-none focus:border-black" />
        <select name="status" defaultValue={typeof status === "string" ? status : ""} aria-label="Статус лота" className="border border-black/15 bg-white px-3 py-2.5 text-sm"><option value="">Все статусы</option>{Object.entries(listingStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <button className="bg-black px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white">Найти</button>
      </form>
      <p className="mt-5 text-xs text-black/50">Показано {listings.length} из максимум 100 последних лотов</p>
      <div className="mt-4 space-y-3">
        {listings.map((listing) => (
          <article key={listing.id} className="grid gap-5 border border-black/10 bg-white p-4 md:grid-cols-[88px_minmax(0,1fr)_auto] md:items-center">
            <div className="relative aspect-[4/5] w-24 overflow-hidden bg-[#efede8] md:w-[88px]"><Image src={listing.images[0]?.thumbnailUrl ?? "/images/product-placeholder.svg"} alt="" fill sizes="88px" className="object-cover" /></div>
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wide"><span className={listing.status === "PUBLISHED" ? "bg-black px-2 py-1 text-white" : "bg-black/10 px-2 py-1"}>{listingStatusLabels[listing.status]}</span><span className="border border-black/15 px-2 py-1">{authenticityLabels[listing.authenticity]}</span></div>
              <h2 className="mt-3 font-semibold">{listing.title}</h2>
              <p className="mt-1 text-xs text-black/50">{listing.brand.name} · {formatPrice(Number(listing.price))}</p>
              <p className="mt-2 break-all text-xs text-black/45">{listing.seller.name} · {listing.seller.email} · {formatDate(listing.createdAt)}</p>
              {listing.status === "PUBLISHED" && <Link href={`/listings/${listing.id}`} className="mt-2 inline-block text-xs underline underline-offset-4">Открыть на сайте</Link>}
            </div>
            {["PUBLISHED", "WITHDRAWN"].includes(listing.status) && <form action={updateListingStatusAction} className="md:min-w-40">
              <input type="hidden" name="listingId" value={listing.id} />
              <input type="hidden" name="operation" value={listing.status === "PUBLISHED" ? "withdraw" : "publish"} />
              <SubmitButton pendingLabel="Сохраняем…" className={`w-full px-4 py-3 text-xs font-semibold uppercase tracking-wide ${listing.status === "PUBLISHED" ? "border border-red-900/30 text-red-900" : "bg-black text-white"}`}>{listing.status === "PUBLISHED" ? "Снять с публикации" : "Опубликовать"}</SubmitButton>
            </form>}
          </article>
        ))}
        {listings.length === 0 && <div className="border border-black/10 bg-white py-16 text-center"><h2 className="font-semibold">Лоты не найдены</h2><p className="mt-2 text-sm text-black/50">Измените запрос или сбросьте фильтр статуса.</p><Link href="/admin/listings" className="mt-4 inline-block text-xs underline">Показать все лоты</Link></div>}
      </div>
    </main>
  );
}
