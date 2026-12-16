import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PlusIcon } from "@/components/icons";
import { authenticityLabels, formatPrice, listingStatusLabels } from "@/lib/format";
import { requireUser } from "@/server/auth/access";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Мои лоты" };

export default async function AccountListingsPage() {
  const user = await requireUser("/listings");
  const listings = await db.listing.findMany({
    where: { sellerId: user.id },
    include: { brand: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-black/15 pb-6">
        <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Личный кабинет</p><h1 className="mt-2 text-4xl font-semibold uppercase tracking-[-0.045em]">Мои лоты</h1></div>
        <Link href="/listings/new" className="flex items-center gap-2 bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white"><PlusIcon className="size-4" />Создать лот</Link>
      </div>
      {listings.length === 0 ? (
        <div className="py-20 text-center"><h2 className="text-xl font-semibold">У вас ещё нет объявлений</h2><p className="mt-3 text-sm text-black/55">Создайте первый лот — он сразу появится в каталоге.</p><Link href="/listings/new" className="mt-6 inline-block border border-black px-5 py-3 text-xs font-semibold uppercase">Добавить вещь</Link></div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 pt-8 sm:grid-cols-3 lg:grid-cols-4">
          {listings.map((listing) => (
            <article key={listing.id}>
              <Link href={["PUBLISHED","RESERVED","SOLD"].includes(listing.status) ? `/listings/${listing.id}` : "/listings"} className="relative block aspect-[4/5] overflow-hidden bg-[#efede8]">
                <Image src={listing.images[0]?.thumbnailUrl ?? "/images/product-placeholder.svg"} alt={listing.title} fill sizes="25vw" className="object-cover" />
              </Link>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-wide text-black/50">{listingStatusLabels[listing.status]} · {authenticityLabels[listing.authenticity]}</p>
              <h2 className="mt-1 text-sm font-medium">{listing.title}</h2>
              <p className="mt-1 text-xs text-black/50">{listing.brand.name}</p>
              <p className="mt-2 text-sm font-semibold">{formatPrice(Number(listing.price))}</p>
              {listing.status === "PUBLISHED" && <Link className="mt-3 inline-block text-sm underline" href={`/listings/${listing.id}/edit`}>Редактировать</Link>}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
