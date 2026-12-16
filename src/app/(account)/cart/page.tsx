import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, TrashIcon } from "@/components/icons";
import { DealForm } from "@/components/deal-form";
import { expireDeals } from "@/modules/offers";
import { SubmitButton } from "@/components/submit-button";
import { authenticityLabels, formatPrice, listingStatusLabels } from "@/lib/format";
import { removeFromCartAction } from "@/modules/cart/actions";
import { requireUser } from "@/server/auth/access";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Корзина" };

export default async function CartPage() {
  const user = await requireUser("/cart");
  await expireDeals();
  const cart = await db.cart.findUnique({
    where: { userId: user.id },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: { listing: { include: {
          reservations: { where: { buyerId: user.id, status: "ACTIVE", expiresAt: { gt: new Date() } }, take: 1 },
          brand: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } } } },
      },
    },
  });
  const items = (cart?.items ?? []).map(item => {
    const { listing } = item;
    const hold = listing.status === "RESERVED" ? listing.reservations[0] : undefined;
    return {
      ...item,
      available: listing.status === "PUBLISHED" || !!hold,
      price: Number(hold?.price ?? listing.price),
      reservationId: hold?.id,
    };
  });
  const availableItems = items.filter(item => item.available);
  const checkout = availableItems.map(({ listingId, price, reservationId }) => ({ listingId, price, reservationId }));
  const total = checkout.reduce((sum, item) => sum + item.price, 0);

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Ваш выбор</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3 border-b border-black/15 pb-6">
        <h1 className="text-4xl font-semibold uppercase tracking-[-0.045em]">Корзина</h1>
        <p className="text-sm text-black/50">{availableItems.length} {availableItems.length === 1 ? "вещь" : availableItems.length < 5 && availableItems.length > 0 ? "вещи" : "вещей"}</p>
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center py-14 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">Здесь пока пусто</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-black/55">Выберите вещь в каталоге и добавьте её в корзину. Каждый лот существует в одном экземпляре.</p>
          <Link href="/catalog" className="mt-7 flex items-center gap-3 bg-black px-6 py-3.5 text-xs font-semibold uppercase tracking-wide text-white">Перейти в каталог <ArrowIcon className="size-5" /></Link>
        </div>
      ) : (
        <div className="grid gap-10 pt-7 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            {items.map(({ id, listing, price, available, reservationId }) => {
              return (
                <article key={id} className="grid grid-cols-[96px_1fr] gap-4 border-b border-black/10 py-5 first:pt-0 sm:grid-cols-[128px_1fr_auto] sm:gap-5">
                  <Link href={available ? `/listings/${listing.id}` : "/cart"} className={`relative aspect-[4/5] overflow-hidden bg-[#efede8] ${!available ? "opacity-45" : ""}`}>
                    <Image src={listing.images[0]?.thumbnailUrl ?? "/images/product-placeholder.svg"} alt={listing.title} fill sizes="128px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 py-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-black/50">{listing.brand.name}</p>
                    <h2 className="mt-1 text-sm font-medium sm:text-base">{available ? <Link href={`/listings/${listing.id}`} className="hover:underline">{listing.title}</Link> : listing.title}</h2>
                    <p className="mt-2 text-xs text-black/50">Размер {listing.size} · {authenticityLabels[listing.authenticity]}</p>
                    <p className="mt-4 font-semibold sm:hidden">{formatPrice(price)}</p>
                    {reservationId && <p className="mt-2 text-xs text-green-800">Ваша цена по торгу</p>}
                    {!available && <p className="mt-3 text-xs font-medium text-red-800">{listingStatusLabels[listing.status]} — исключён из суммы</p>}
                    <form action={removeFromCartAction} className="mt-4">
                      <input type="hidden" name="itemId" value={id} />
                      <SubmitButton pendingLabel="Удаляем…" className="flex items-center gap-2 text-xs text-black/50 underline underline-offset-4 hover:text-black"><TrashIcon className="size-4" />Удалить</SubmitButton>
                    </form>
                  </div>
                  <p className="hidden py-1 text-right font-semibold sm:block">{formatPrice(price)}</p>
                </article>
              );
            })}
          </div>
          <aside className="h-fit bg-[#f4f2ee] p-6 lg:sticky lg:top-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Ваш заказ</h2>
            <dl className="mt-6 space-y-3 border-b border-black/10 pb-5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-black/55">Доступные вещи</dt><dd>{availableItems.length}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-black/55">Стоимость</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <div className="mt-5 flex items-baseline justify-between gap-4"><p className="font-semibold">Итого</p><p className="text-xl font-bold">{formatPrice(total)}</p></div>
            {checkout.length > 0 ? (
              <DealForm key={JSON.stringify(checkout)} mode="buy" price={total} items={checkout} />
            ) : <p className="mt-5 text-sm">Нет доступных товаров для оформления.</p>}
            <Link href="/catalog" className="mt-5 flex items-center justify-between border-t border-black/10 pt-5 text-xs font-semibold uppercase tracking-wide">Продолжить покупки <ArrowIcon className="size-5" /></Link>
          </aside>
        </div>
      )}
    </main>
  );
}
