import type { Metadata } from "next";
import { ListingForm } from "@/components/listing-form";
import { requireUser } from "@/server/auth/access";
import { getListingOptions } from "@/modules/listings/options";

export const metadata: Metadata = { title: "Новый лот" };

export default async function NewListingPage() {
  await requireUser("/listings/new");
  const options = await getListingOptions();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Продажа на GRSshop</p>
      <h1 className="mt-2 text-4xl font-semibold uppercase tracking-[-0.045em]">Новый лот</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-black/55">Заполните информацию о вещи. Честное описание и качественные фотографии помогут покупателю сделать выбор.</p>
      <ListingForm options={options} />
    </main>
  );
}
