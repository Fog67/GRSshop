"use client";

import { useActionState } from "react";
import { BagIcon } from "@/components/icons";
import { addToCartAction } from "@/modules/cart/actions";

export function AddToCartButton({ listingId }: { listingId: string }) {
  const [state, action, pending] = useActionState(addToCartAction, {});
  return (
    <form action={action} className="mt-7">
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="returnTo" value={`/listings/${listingId}`} />
      {state.error && <p role="alert" className="mb-3 border border-red-800/20 bg-red-50 p-3 text-sm text-red-900">{state.error}</p>}
      <button disabled={pending} className="flex w-full items-center justify-center gap-3 bg-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-black/80 disabled:cursor-wait disabled:opacity-60">
        <BagIcon className="size-5" />{pending ? "Добавляем…" : "Добавить в корзину"}
      </button>
    </form>
  );
}
