"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { authenticityLabels, conditionLabels, genderLabels } from "@/lib/format";
import type { CatalogQuery } from "@/modules/catalog/types";
import { ChevronIcon } from "./icons";

type Options = {
  brands: { name: string; slug: string }[];
  categories: { name: string; slug: string; children: { name: string; slug: string }[] }[];
  sizes: string[];
  minPrice: number;
  maxPrice: number;
};

const selectClass = "mt-2 w-full border border-black/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-black";
const inputClass = "mt-2 w-full border border-black/15 bg-white px-3 py-2.5 text-sm outline-none placeholder:text-black/35 focus:border-black";

export function CatalogFilters({ query, options }: { query: CatalogQuery; options: Options }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const activeCount = [query.brand, query.category, query.size, query.minPrice, query.maxPrice, query.condition, query.gender, query.authenticity].filter((value) => value !== undefined).length;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const openOnDesktop = () => {
      if (media.matches && detailsRef.current) detailsRef.current.open = true;
    };
    openOnDesktop();
    media.addEventListener("change", openOnDesktop);
    return () => media.removeEventListener("change", openOnDesktop);
  }, []);

  return (
    <details ref={detailsRef} className="catalog-filters border-b border-black/15 lg:border-b-0" open={activeCount > 0}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm font-semibold uppercase tracking-wide lg:hidden">
        <span>Фильтры{activeCount > 0 ? ` · ${activeCount}` : ""}</span>
        <ChevronIcon className="size-5" />
      </summary>
      <form action="/catalog" method="get" className="filter-form pb-6 lg:block lg:pb-0">
        <div className="mb-6 hidden items-center justify-between border-b border-black/15 pb-4 lg:flex">
          <h2 className="text-sm font-semibold uppercase tracking-wide">Фильтры</h2>
          {activeCount > 0 && <span className="text-xs text-black/45">{activeCount}</span>}
        </div>
        {query.style && <input type="hidden" name="style" value={query.style} />}
        <input type="hidden" name="sort" value={query.sort} />

        <label className="block text-xs font-semibold uppercase tracking-wide">Поиск
          <input type="search" name="q" defaultValue={query.q} placeholder="Название или описание" className={inputClass} />
        </label>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide">Бренд
          <select name="brand" defaultValue={query.brand ?? ""} className={selectClass}>
            <option value="">Все бренды</option>
            {options.brands.map((brand) => <option key={brand.slug} value={brand.slug}>{brand.name}</option>)}
          </select>
        </label>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide">Категория
          <select name="category" defaultValue={query.category ?? ""} className={selectClass}>
            <option value="">Все категории</option>
            {options.categories.map((category) => (
              <optgroup key={category.slug} label={category.name}>
                <option value={category.slug}>Вся категория</option>
                {category.children.map((child) => <option key={child.slug} value={child.slug}>{child.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide">Размер
          <select name="size" defaultValue={query.size ?? ""} className={selectClass}>
            <option value="">Любой размер</option>
            {options.sizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold uppercase tracking-wide">Цена, ₽</legend>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" name="minPrice" min="0" max={options.maxPrice} defaultValue={query.minPrice} placeholder={`От ${options.minPrice}`} aria-label="Цена от" className={inputClass} />
            <input type="number" name="maxPrice" min="0" max={options.maxPrice} defaultValue={query.maxPrice} placeholder={`До ${options.maxPrice}`} aria-label="Цена до" className={inputClass} />
          </div>
        </fieldset>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide">Тип товара
          <select name="authenticity" defaultValue={query.authenticity ?? ""} className={selectClass}>
            <option value="">Оригинал и реплика</option>
            {Object.entries(authenticityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide">Состояние
          <select name="condition" defaultValue={query.condition ?? ""} className={selectClass}>
            <option value="">Любое состояние</option>
            {Object.entries(conditionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide">Пол
          <select name="gender" defaultValue={query.gender ?? ""} className={selectClass}>
            <option value="">Любой</option>
            {Object.entries(genderLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>

        <button type="submit" className="mt-7 w-full bg-black px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-black/80">Показать товары</button>
        <Link href={query.style ? `/catalog?style=${query.style}` : "/catalog"} className="mt-3 block py-2 text-center text-xs text-black/55 underline underline-offset-4 hover:text-black">Сбросить фильтры</Link>
      </form>
    </details>
  );
}
