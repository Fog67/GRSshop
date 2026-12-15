import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { CheckIcon, StarIcon } from "@/components/icons";
import { ListingGallery } from "@/components/listing-gallery";
import { authenticityLabels, conditionLabels, formatDate, formatPrice, genderLabels, styleLabels } from "@/lib/format";
import { getPublishedListing } from "@/modules/catalog/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getPublishedListing((await params).id);
  if (!listing) notFound();
  return { title: listing.title, description: listing.description.slice(0, 160) };
}

export default async function ListingPage({ params }: Props) {
  const listing = await getPublishedListing((await params).id);
  if (!listing) notFound();

  const profile = listing.seller.sellerProfile;
  const characteristics = [
    ["Категория", listing.category.parent ? `${listing.category.parent.name} / ${listing.category.name}` : listing.category.name],
    ["Стиль", styleLabels[listing.style]],
    ["Тип товара", authenticityLabels[listing.authenticity]],
    ["Размер", listing.size],
    ["Цвет", listing.color],
    ["Материал", listing.material],
    ["Состояние", conditionLabels[listing.condition]],
    ["Пол", genderLabels[listing.gender]],
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 sm:pt-10 lg:px-10">
      <nav aria-label="Хлебные крошки" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-black/45">
        <Link href="/catalog" className="hover:text-black">Каталог</Link><span>/</span>
        <Link href={`/catalog?category=${listing.category.slug}`} className="hover:text-black">{listing.category.name}</Link><span>/</span>
        <span className="text-black/70">{listing.brand.name}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] lg:gap-14">
        <ListingGallery images={listing.images} title={listing.title} />
        <div className="lg:pt-2">
          <Link href={`/catalog?brand=${listing.brand.slug}`} className="text-xs font-bold uppercase tracking-[0.16em] text-black/55 hover:text-black">{listing.brand.name}</Link>
          <h1 className="mt-3 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">{listing.title}</h1>
          <p className="mt-5 text-2xl font-bold tracking-[-0.03em]">{formatPrice(Number(listing.price))}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className={`px-3 py-2 text-xs font-bold uppercase tracking-wide ${listing.authenticity === "ORIGINAL" ? "bg-black text-white" : "border border-black/20 bg-white"}`}>{authenticityLabels[listing.authenticity]}</span>
            <span className="inline-flex bg-[#f2f0ec] px-3 py-2 text-xs text-black/65">{conditionLabels[listing.condition]} · Размер {listing.size}</span>
          </div>
          <AddToCartButton listingId={listing.id} />

          <section className="mt-9 border-t border-black/15 pt-7">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Описание</h2>
            <p className="mt-4 text-sm leading-7 text-black/65">{listing.description}</p>
          </section>

          <section className="mt-8 border-t border-black/15 pt-7">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Характеристики</h2>
            <dl className="mt-4">
              {characteristics.map(([label, value]) => <div key={label} className="grid grid-cols-[110px_1fr] gap-4 border-b border-black/10 py-3 text-sm"><dt className="text-black/45">{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </section>

          <section className="mt-8 bg-[#f4f2ee] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-black/45">Продавец</p>
                <h2 className="mt-1 text-lg font-semibold">{profile?.shopName ?? listing.seller.name}</h2>
              </div>
              {profile?.isVerified && <span className="flex items-center gap-1.5 text-xs text-black/60"><CheckIcon className="size-4" /> Проверен</span>}
            </div>
            {profile?.description && <p className="mt-3 text-sm leading-6 text-black/55">{profile.description}</p>}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-black/10 pt-4 text-xs text-black/60">
              <span className="flex items-center gap-1.5"><StarIcon className="size-4 text-black" /> {Number(profile?.rating ?? 0).toFixed(1)} рейтинг</span>
              <span>На GRSshop с {formatDate(listing.seller.createdAt)}</span>
            </div>
          </section>

          <div className="mt-6 grid gap-3 text-xs leading-5 text-black/55 sm:grid-cols-2">
            <p className="border border-black/10 p-4"><strong className="mb-1 block text-black">Проверка платформой</strong>Лот проходит ручную проверку на складе перед отправкой.</p>
            <p className="border border-black/10 p-4"><strong className="mb-1 block text-black">Единственный экземпляр</strong>Вещь существует в одном размере и количестве.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
