import { db } from "@/server/db";

export async function getListingOptions() {
  const [brands, categories] = await Promise.all([
    db.brand.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.category.findMany({
      where: { isActive: true, parentId: null },
      select: { id: true, name: true, children: { where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } } },
      orderBy: { name: "asc" },
    }),
  ]);

  return { brands, categories };
}
