"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { safeCallbackUrl } from "@/lib/navigation";
import { auth } from "@/server/auth";
import { requireUser } from "@/server/auth/access";
import { db } from "@/server/db";

export type CartActionState = { error?: string };

export async function addToCartAction(_previous: CartActionState, formData: FormData): Promise<CartActionState> {
  const listingId = z.string().min(1).max(100).safeParse(formData.get("listingId"));
  if (!listingId.success) return { error: "Не удалось определить лот" };

  const returnTo = safeCallbackUrl(String(formData.get("returnTo") ?? `/listings/${listingId.data}`));
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent(returnTo)}&reason=cart`);
  }

  const listing = await db.listing.findUnique({
    where: { id: listingId.data },
    select: { sellerId: true, status: true },
  });
  if (!listing || listing.status !== "PUBLISHED") return { error: "Этот лот больше недоступен" };
  if (listing.sellerId === session.user.id) return { error: "Свой лот нельзя добавить в корзину" };

  const cart = await db.cart.upsert({
    where: { userId: session.user.id },
    update: {},
    create: { userId: session.user.id },
  });
  await db.cartItem.upsert({
    where: { cartId_listingId: { cartId: cart.id, listingId: listingId.data } },
    update: {},
    create: { cartId: cart.id, listingId: listingId.data, quantity: 1 },
  });

  revalidatePath("/", "layout");
  redirect("/cart");
}

export async function removeFromCartAction(formData: FormData) {
  const user = await requireUser("/cart");
  const itemId = z.string().min(1).max(100).safeParse(formData.get("itemId"));
  if (!itemId.success) return;

  await db.cartItem.deleteMany({ where: { id: itemId.data, cart: { userId: user.id } } });
  revalidatePath("/", "layout");
}
