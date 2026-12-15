import Link from "next/link";
import { SearchIcon } from "./icons";

export function EmptyCatalog({ query, style }: { query?: string; style?: string }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center border border-dashed border-black/20 bg-[#faf9f7] px-6 py-16 text-center">
      <SearchIcon className="size-9 text-black/35" />
      <h2 className="mt-5 text-xl font-semibold">Ничего не найдено</h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-black/55">
        {query ? `По запросу «${query}» подходящих лотов нет. ` : "С такими параметрами лотов не найдено. "}
        Попробуйте изменить запрос или убрать часть фильтров.
      </p>
      <Link href={style ? `/catalog?style=${style}` : "/catalog"} className="mt-7 bg-black px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white hover:bg-black/80">Сбросить фильтры</Link>
    </div>
  );
}
