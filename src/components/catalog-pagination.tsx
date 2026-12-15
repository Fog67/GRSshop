import Link from "next/link";
import { catalogHref } from "@/modules/catalog/query";
import type { CatalogQuery } from "@/modules/catalog/types";

export function CatalogPagination({ query, pageCount }: { query: CatalogQuery; pageCount: number }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav aria-label="Страницы каталога" className="mt-12 flex items-center justify-center gap-2">
      {query.page > 1 && <Link href={catalogHref(query, { page: query.page - 1 })} className="border border-black/15 px-4 py-2.5 text-xs hover:border-black">Назад</Link>}
      {pages.map((page) => <Link key={page} href={catalogHref(query, { page })} aria-current={page === query.page ? "page" : undefined} className={`min-w-10 border px-3 py-2.5 text-center text-xs ${page === query.page ? "border-black bg-black text-white" : "border-black/15 hover:border-black"}`}>{page}</Link>)}
      {query.page < pageCount && <Link href={catalogHref(query, { page: query.page + 1 })} className="border border-black/15 px-4 py-2.5 text-xs hover:border-black">Далее</Link>}
    </nav>
  );
}
