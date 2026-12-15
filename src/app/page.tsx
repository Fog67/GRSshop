import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { SectionHeading } from "@/components/section-heading";
import { getHomeData } from "@/modules/catalog/queries";

export const dynamic = "force-dynamic";

const styles = [
  { name: "Casual", slug: "CASUAL", image: "/images/styles/casual.jpg", description: "Спокойная база и вещи на каждый день" },
  { name: "Nefor", slug: "NEFOR", image: "/images/styles/nefor.jpg", description: "Уличная мода и выразительные силуэты" },
  { name: "Opium", slug: "OPIUM", image: "/images/styles/opium.jpg", description: "Смелые детали и новая эстетика" },
];

export default async function HomePage() {
  const { newListings, popularBrands, categories } = await getHomeData();

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <section className="pb-16 pt-10 sm:pb-20 sm:pt-14">
        <div className="mb-7 text-center sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Ваш гардероб — ваши правила</p>
          <h1 className="mt-3 text-2xl font-semibold uppercase tracking-[-0.035em] sm:text-3xl">Выберите настроение</h1>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
          {styles.map((style, index) => (
            <Link key={style.slug} href={`/catalog?style=${style.slug}`} className="group relative aspect-[4/5] overflow-hidden bg-[#efede8]">
              <Image src={style.image} alt={`${style.name}: ${style.description}`} fill sizes="(max-width: 640px) 100vw, 33vw" loading={index === 0 ? "eager" : "lazy"} className="object-cover grayscale-[15%] transition duration-700 group-hover:scale-[1.035] group-hover:grayscale-0" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/0 to-black/5" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white sm:p-6">
                <span>
                  <span className="block text-2xl font-bold uppercase tracking-[-0.04em]">{style.name}</span>
                  <span className="mt-1 block max-w-[230px] text-xs leading-5 text-white/75">{style.description}</span>
                </span>
                <ArrowIcon className="mb-1 size-6 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="pb-16 sm:pb-20">
        <SectionHeading eyebrow="Только что на сайте" title="Новые лоты" href="/catalog" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-4">
          {newListings.map((listing, index) => <ListingCard key={listing.id} listing={listing} eager={index < 2} />)}
        </div>
      </section>

      <section className="mb-16 bg-[#181816] px-5 py-10 text-white sm:mb-20 sm:px-10 sm:py-14">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xl font-semibold uppercase tracking-[-0.025em] sm:text-2xl">Популярные бренды</h2>
          <p className="text-xs text-white/50">Выбор покупателей GRSshop</p>
        </div>
        <div className="grid grid-cols-2 border-l border-t border-white/15 sm:grid-cols-3 lg:grid-cols-6">
          {popularBrands.map((brand) => (
            <Link key={brand.slug} href={`/catalog?brand=${brand.slug}`} className="group flex min-h-32 flex-col justify-between border-b border-r border-white/15 p-4 transition hover:bg-white hover:text-black sm:min-h-40 sm:p-5">
              <span className="font-display text-xl leading-tight sm:text-2xl">{brand.name}</span>
              <span className="mt-6 text-[11px] uppercase tracking-wide text-white/45 transition group-hover:text-black/50">{brand._count.listings} {brand._count.listings === 1 ? "лот" : "лота"}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading eyebrow="Найдите свою вещь" title="Категории" />
        <div className="grid border-t border-black/15 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Link key={category.slug} href={`/catalog?category=${category.slug}`} className="group flex min-h-32 items-end justify-between border-b border-black/15 py-5 sm:min-h-44 sm:p-6 lg:border-r lg:p-6">
              <span>
                <span className="text-xs text-black/35">0{index + 1}</span>
                <span className="mt-3 block text-lg font-semibold uppercase tracking-[-0.025em]">{category.name}</span>
              </span>
              <ArrowIcon className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
