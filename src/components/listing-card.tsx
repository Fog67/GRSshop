import Image from "next/image";
import Link from "next/link";
import { authenticityLabels, conditionLabels, formatPrice } from "@/lib/format";
import type { ListingCardData } from "@/modules/catalog/types";

export function ListingCard({ listing, eager = false }: { listing: ListingCardData; eager?: boolean }) {
  return (
    <article className="group min-w-0">
      <Link href={`/listings/${listing.id}`} className="relative block aspect-[4/5] overflow-hidden bg-[#efede8]" aria-label={`${listing.brand} ${listing.title}`}>
        <Image src={listing.image} alt={listing.title} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" loading={eager ? "eager" : "lazy"} className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]" />
        <span className="absolute left-2 top-2 bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide sm:left-3 sm:top-3">{conditionLabels[listing.condition]}</span>
        <span className={`absolute right-2 top-2 px-2 py-1 text-[10px] font-bold uppercase tracking-wide sm:right-3 sm:top-3 ${listing.authenticity === "ORIGINAL" ? "bg-black text-white" : "bg-white text-black"}`}>{authenticityLabels[listing.authenticity]}</span>
      </Link>
      <div className="pt-3 sm:pt-4">
        <Link href={`/catalog?brand=${listing.brandSlug}`} className="text-[11px] font-bold uppercase tracking-[0.12em] text-black/55 hover:text-black sm:text-xs">{listing.brand}</Link>
        <h3 className="mt-1 min-h-10 text-[13px] leading-5 sm:text-sm">
          <Link href={`/listings/${listing.id}`} className="line-clamp-2 hover:underline">{listing.title}</Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <p className="text-sm font-bold sm:text-base">{formatPrice(listing.price)}</p>
          <p className="text-[11px] text-black/50">{listing.size}</p>
        </div>
      </div>
    </article>
  );
}
