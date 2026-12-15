import { Authenticity, Gender, ItemCondition, Style } from "@prisma/client";
import type { CatalogQuery, SearchParams } from "./types";

const sorts = ["newest", "price_asc", "price_desc"] as const;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function text(value: string | string[] | undefined) {
  const result = first(value)?.trim();
  return result || undefined;
}

function price(value: string | string[] | undefined) {
  const raw = text(value);
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function enumValue<T extends string>(value: string | string[] | undefined, values: readonly T[]) {
  const raw = text(value);
  return values.includes(raw as T) ? (raw as T) : undefined;
}

export function parseCatalogQuery(params: SearchParams): CatalogQuery {
  const rawPage = Number(text(params.page) ?? "1");
  return {
    q: text(params.q)?.slice(0, 120),
    brand: text(params.brand),
    category: text(params.category),
    size: text(params.size),
    minPrice: price(params.minPrice),
    maxPrice: price(params.maxPrice),
    condition: enumValue(params.condition, Object.values(ItemCondition)),
    gender: enumValue(params.gender, Object.values(Gender)),
    style: enumValue(params.style, Object.values(Style)),
    authenticity: enumValue(params.authenticity, Object.values(Authenticity)),
    sort: enumValue(params.sort, sorts) ?? "newest",
    page: Number.isInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 10_000) : 1,
  };
}

export function queryToSearchParams(query: CatalogQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "" && !(key === "page" && value === 1) && !(key === "sort" && value === "newest")) {
      params.set(key, String(value));
    }
  }
  return params;
}

export function catalogHref(query: CatalogQuery, changes: Partial<CatalogQuery>) {
  const params = queryToSearchParams({ ...query, page: 1, ...changes });
  const value = params.toString();
  return value ? `/catalog?${value}` : "/catalog";
}
