import { cache } from "react";
import { expireDeals } from "@/modules/offers";
import { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import type { CatalogPageData, CatalogQuery, ListingCardData } from "./types";

const PAGE_SIZE = 12;

const cardInclude = {
  brand: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 1 },
} satisfies Prisma.ListingInclude;

type CardRecord = Prisma.ListingGetPayload<{ include: typeof cardInclude }>;

function toCard(listing: CardRecord): ListingCardData {
  return {
    id: listing.id,
    title: listing.title,
    brand: listing.brand.name,
    brandSlug: listing.brand.slug,
    price: Number(listing.price),
    size: listing.size,
    condition: listing.condition,
    authenticity: listing.authenticity,
    image: listing.images[0]?.thumbnailUrl ?? "/images/product-placeholder.svg",
  };
}

function whereFor(query: CatalogQuery): Prisma.ListingWhereInput {
  const where: Prisma.ListingWhereInput = { status: "PUBLISHED" };

  if (query.q) {
    where.OR = [
      { title: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
      { brand: { name: { contains: query.q, mode: "insensitive" } } },
    ];
  }
  if (query.brand) where.brand = { slug: query.brand };
  if (query.category) {
    where.category = { OR: [{ slug: query.category }, { parent: { slug: query.category } }] };
  }
  if (query.size) where.size = query.size;
  if (query.condition) where.condition = query.condition;
  if (query.gender) where.gender = query.gender;
  if (query.style) where.style = query.style;
  if (query.authenticity) where.authenticity = query.authenticity;
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      gte: query.minPrice,
      lte: query.maxPrice,
    };
  }

  return where;
}

export async function getCatalogPage(query: CatalogQuery): Promise<CatalogPageData> {
  const where = whereFor(query);
  const orderBy: Prisma.ListingOrderByWithRelationInput | Prisma.ListingOrderByWithRelationInput[] =
    query.sort === "price_asc"
      ? { price: "asc" }
      : query.sort === "price_desc"
        ? { price: "desc" }
        : [{ publishedAt: "desc" }, { createdAt: "desc" }];

  const [records, total] = await Promise.all([
    db.listing.findMany({
      where,
      include: cardInclude,
      orderBy,
      skip: (query.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.listing.count({ where }),
  ]);

  return {
    listings: records.map(toCard),
    total,
    page: query.page,
    pageCount: Math.ceil(total / PAGE_SIZE),
  };
}

export async function getCatalogOptions() {
  const [brands, categories, sizes, price] = await Promise.all([
    db.brand.findMany({ where: { isActive: true }, select: { name: true, slug: true }, orderBy: { name: "asc" } }),
    db.category.findMany({
      where: { isActive: true, parentId: null },
      select: { name: true, slug: true, children: { select: { name: true, slug: true }, orderBy: { name: "asc" } } },
      orderBy: { name: "asc" },
    }),
    db.listing.findMany({ where: { status: "PUBLISHED" }, select: { size: true }, distinct: ["size"], orderBy: { size: "asc" } }),
    db.listing.aggregate({ where: { status: "PUBLISHED" }, _min: { price: true }, _max: { price: true } }),
  ]);

  return {
    brands,
    categories,
    sizes: sizes.map((item) => item.size),
    minPrice: Number(price._min.price ?? 0),
    maxPrice: Number(price._max.price ?? 0),
  };
}

export async function getHomeData() {
  await expireDeals();
  const [newListings, popularBrands, categories] = await Promise.all([
    db.listing.findMany({
      where: { status: "PUBLISHED" },
      include: cardInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    db.brand.findMany({
      where: { isActive: true },
      select: {
        name: true,
        slug: true,
        _count: { select: { listings: { where: { status: "PUBLISHED" } } } },
      },
      orderBy: { listings: { _count: "desc" } },
      take: 6,
    }),
    db.category.findMany({
      where: { isActive: true, parentId: null },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return { newListings: newListings.map(toCard), popularBrands, categories };
}

export const getPublishedListing = cache(async (id: string) => {
  await expireDeals();
  return db.listing.findFirst({
    where: { id, status: { in: ["PUBLISHED", "RESERVED", "SOLD"] } },
    include: {
      brand: true,
      category: { include: { parent: true } },
      images: { orderBy: { sortOrder: "asc" } },
      seller: { select: { name: true, createdAt: true, sellerProfile: true } },
    },
  });
});
