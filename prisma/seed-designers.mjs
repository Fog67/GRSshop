import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const items = JSON.parse(readFileSync(new URL("./designer-lots.json", import.meta.url), "utf8"));
const db = new PrismaClient();
const names = { "enfants-riches-deprimes": "Enfants Riches Déprimés", "rick-owens": "Rick Owens" };
const ids = items.map(item => item.id);
assert.equal(new Set(ids).size, 20);
assert.equal(new Set(items.flatMap(item => item.images)).size, 40);
for (const brand of Object.keys(names)) {
  for (const type of ["ORIGINAL", "REPLICA"]) {
    assert.equal(items.filter(item => item.brand === brand && item.authenticity === type).length, 5);
  }
}

async function seed(tx) {
  const brands = {};
  for (const [slug, name] of Object.entries(names)) {
    const brand = await tx.brand.upsert({ where: { slug }, update: {}, create: { slug, name } });
    assert(brand.isActive);
    brands[slug] = brand.id;
  }
  const categories = new Map((await tx.category.findMany({ where: { isActive: true } })).map(c => [c.slug, c.id]));
  const existing = new Set((await tx.listing.findMany({ where: { id: { in: ids } }, select: { id: true } })).map(l => l.id));
  const lots = [], photos = [];
  for (const [i, item] of items.entries()) {
    const { brand, category, images, source, description, ...fields } = item;
    if (existing.has(item.id)) continue;
    assert(categories.has(category), category);
    assert(source.startsWith("https://"));
    const note = fields.authenticity === "REPLICA"
      ? "Учебная реплика. Фотографии и характеристики относятся к исходной модели."
      : "Учебный лот. Каталожные фотографии, подлинность экземпляра не проверялась.";
    const position = (i % 5) * 4 + (i >= 10 ? 1 : 0) + (i % 10 >= 5 ? 2 : 0);
    lots.push({
      ...fields, description: description + " " + note, sellerId: "seed-seller-0" + (1 + i % 3),
      brandId: brands[brand], categoryId: categories.get(category), condition: "NEW",
      status: "PUBLISHED", style: "OPIUM", publishedAt: new Date(Date.now() - position * 60000),
    });
    images.forEach((url, sortOrder) => photos.push({
      listingId: item.id, url: url + "&width=960", thumbnailUrl: url + (sortOrder ? "&width=960" : "&width=480"),
      isCover: sortOrder === 0, sortOrder,
    }));
  }
  if (lots.length) {
    await tx.listing.createMany({ data: lots });
    await tx.listingImage.createMany({ data: photos });
  }
  return lots.length;
}

try {
  const count = await db.$transaction(seed, { timeout: 30000 });
  console.log("Created", count);
  const rows = await db.listing.findMany({ where: { id: { in: ids } },
    select: { brand: { select: { name: true } }, authenticity: true, status: true, _count: { select: { images: true } } } });
  assert.equal(rows.length, 20);
  console.log(rows.reduce((acc,r) => {
    const key = [r.brand.name, r.authenticity, r.status].join(" ");
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {}));
  console.log("Photos", rows.reduce((sum,r) => sum + r._count.images, 0));
} catch (error) {
  console.error(error.name, error.code, error.meta?.field_name);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
