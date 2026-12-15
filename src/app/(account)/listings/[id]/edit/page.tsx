import { notFound } from "next/navigation";
import { ListingForm } from "@/components/listing-form";
import { getListingOptions } from "@/modules/listings/options";
import { requireUser } from "@/server/auth/access";
import { db } from "@/server/db";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/listings/${id}/edit`);
  const listing = await db.listing.findUnique({
    where: { id, sellerId: user.id, status: "PUBLISHED" },
    select: {
      id: true, title: true, description: true, price: true, style: true, condition: true,
      gender: true, authenticity: true, brandId: true, categoryId: true, size: true,
      color: true, material: true,
      images: { orderBy: { sortOrder: "asc" }, select: { thumbnailUrl: true } },
    },
  });
  if (!listing) notFound();
  const { price, images, ...fields } = listing;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-semibold uppercase">Редактирование лота</h1>
      <ListingForm options={await getListingOptions()} initial={{
        ...fields, price: price.toString(), photos: images.map(image => image.thumbnailUrl),
      }} />
    </main>
  );
}
