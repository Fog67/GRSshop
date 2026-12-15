import type { Metadata } from "next";
import { ListingForm } from "@/components/listing-form";
import { requireUser } from "@/server/auth/access";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Новый лот" };

export default async function NewListingPage() {
  await requireUser("/listings/new");
  const [brands, categories] = await Promise.all([
    db.brand.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.category.findMany({
      where: { isActive: true, parentId: null },
      select: { id: true, name: true, children: { where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Продажа на GRSshop</p>
      <h1 className="mt-2 text-4xl font-semibold uppercase tracking-[-0.045em]">Новый лот</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-black/55">Заполните информацию о вещи. Честное описание и качественные фотографии помогут покупателю сделать выбор.</p>
      <ListingForm options={{ brands, categories }} />
    </main>
  );
}
