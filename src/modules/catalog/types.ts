import type { Authenticity, Gender, ItemCondition, Style } from "@prisma/client";

export type SearchParams = Record<string, string | string[] | undefined>;

export type CatalogQuery = {
  q?: string;
  brand?: string;
  category?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ItemCondition;
  gender?: Gender;
  style?: Style;
  authenticity?: Authenticity;
  sort: "newest" | "price_asc" | "price_desc";
  page: number;
};

export type ListingCardData = {
  id: string;
  title: string;
  brand: string;
  brandSlug: string;
  price: number;
  size: string;
  condition: ItemCondition;
  authenticity: Authenticity;
  image: string;
};

export type CatalogPageData = {
  listings: ListingCardData[];
  total: number;
  page: number;
  pageCount: number;
};
