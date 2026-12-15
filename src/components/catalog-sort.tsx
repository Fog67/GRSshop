import { queryToSearchParams } from "@/modules/catalog/query";
import type { CatalogQuery } from "@/modules/catalog/types";

export function CatalogSort({ query }: { query: CatalogQuery }) {
  const params = queryToSearchParams({ ...query, page: 1 });
  params.delete("sort");

  return (
    <form action="/catalog" method="get" className="flex items-center gap-2">
      {Array.from(params.entries()).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
      <label htmlFor="catalog-sort" className="hidden text-xs text-black/50 sm:block">Сортировка</label>
      <select id="catalog-sort" name="sort" defaultValue={query.sort} className="max-w-[180px] border-0 bg-transparent py-2 text-xs font-semibold outline-none sm:max-w-none">
        <option value="newest">Сначала новые</option>
        <option value="price_asc">Цена: по возрастанию</option>
        <option value="price_desc">Цена: по убыванию</option>
      </select>
      <button type="submit" className="border border-black/20 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide transition hover:border-black">Применить</button>
    </form>
  );
}
