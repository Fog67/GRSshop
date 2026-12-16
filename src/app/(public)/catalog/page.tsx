import type { Metadata } from "next";
import { CatalogFilters } from "@/components/catalog-filters";
import { CatalogPagination } from "@/components/catalog-pagination";
import { CatalogSort } from "@/components/catalog-sort";
import { EmptyCatalog } from "@/components/empty-catalog";
import { ListingCard } from "@/components/listing-card";
import { styleLabels } from "@/lib/format";
import { getCatalogOptions, getCatalogPage } from "@/modules/catalog/queries";
import { parseCatalogQuery } from "@/modules/catalog/query";
import type { SearchParams } from "@/modules/catalog/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Каталог" };

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = parseCatalogQuery(params);
  const resetHref = query.style ? `/catalog?style=${query.style}&filters=open` : "/catalog?filters=open";
  const [data, options] = await Promise.all([getCatalogPage(query), getCatalogOptions()]);
  const title = query.style ? styleLabels[query.style] : query.q ? `Поиск: ${query.q}` : "Каталог";

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-4 pt-8 sm:px-6 sm:pt-12 lg:px-10">
      <div className="mb-8 sm:mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">Брендовые вещи с историей</p>
        <h1 className="mt-2 text-3xl font-semibold uppercase tracking-[-0.045em] sm:text-4xl">{title}</h1>
      </div>
      <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
        <CatalogFilters key={JSON.stringify([query, params.filters])} query={query} options={options} resetHref={resetHref} initiallyOpen={params.filters === "open"} />
        <section aria-label="Товары">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-black/15 pb-3">
            <p className="text-xs text-black/50">{data.total} {data.total === 1 ? "товар" : data.total < 5 ? "товара" : "товаров"}</p>
            <CatalogSort query={query} />
          </div>
          {data.listings.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
                {data.listings.map((listing, index) => <ListingCard key={listing.id} listing={listing} eager={index < 4} />)}
              </div>
              <CatalogPagination query={query} pageCount={data.pageCount} />
            </>
          ) : <EmptyCatalog query={query.q} resetHref={resetHref} />}
        </section>
      </div>
    </main>
  );
}
