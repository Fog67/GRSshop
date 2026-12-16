"use server";

import { Authenticity, Gender, ItemCondition, Style } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { requireUser } from "@/server/auth/access";
import { db } from "@/server/db";

export type ListingFormState = { error?: string };

const listingSchema = z.object({
  title: z.string().trim().min(5, "Название должно содержать минимум 5 символов").max(100),
  description: z.string().trim().min(30, "Добавьте описание минимум на 30 символов").max(3000),
  brandId: z.string().min(1, "Выберите бренд"),
  categoryId: z.string().min(1, "Выберите категорию"),
  gender: z.enum(Gender),
  size: z.string().trim().min(1, "Укажите размер").max(30),
  color: z.string().trim().min(2, "Укажите цвет").max(50),
  material: z.string().trim().min(2, "Укажите материал").max(100),
  condition: z.enum(ItemCondition),
  style: z.enum(Style),
  authenticity: z.enum(Authenticity),
  price: z.coerce.number().int("Цена должна быть целым числом").positive("Цена должна быть больше нуля").max(100_000_000),
});

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

async function saveImages(files: File[]) {
  const images = [];
  for (const [index, file] of files.entries()) {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 }).rotate();
    const format = (await image.metadata()).format;
    if (!["jpeg", "png", "webp"].includes(format)) throw new Error("Unsupported image");
    const encode = async (width: number, quality: number) => {
      const bytes = await image.clone().resize({
        width, height: width * 1.25, fit: "inside", withoutEnlargement: true,
      }).webp({ quality }).toBuffer();
      return "data:image/webp;base64," + bytes.toString("base64");
    };
    images.push({
      url: await encode(1200, 76),
      thumbnailUrl: await encode(360, 70),
      isCover: index === 0,
      sortOrder: index,
    });
  }
  return images;
}

export async function saveListingAction(listingId: string | null, _previous: ListingFormState, formData: FormData): Promise<ListingFormState> {
  const user = await requireUser(listingId ? `/listings/${listingId}/edit` : "/listings/new");
  const parsed = listingSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте поля формы" };

  const files = formData.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if ((!listingId && !files.length) || files.length > 10) return { error: "Добавьте от 1 до 10 фотографий" };
  if (files.some((file) => !allowedImageTypes.has(file.type))) return { error: "Поддерживаются только JPG, PNG и WebP" };
  if (files.reduce((sum, file) => sum + file.size, 0) > 4000000) return { error: "Общий размер фото не должен превышать 4 МБ" };

  const [brand, category] = await Promise.all([
    db.brand.findFirst({ where: { id: parsed.data.brandId, isActive: true }, select: { id: true } }),
    db.category.findFirst({ where: { id: parsed.data.categoryId, isActive: true }, select: { id: true } }),
  ]);
  if (!brand || !category) return { error: "Выбранный бренд или категория недоступны" };

  let savedImages: Awaited<ReturnType<typeof saveImages>>;
  try {
    savedImages = await saveImages(files);
  } catch {
    return { error: "Не удалось обработать фотографии. Проверьте файлы и попробуйте ещё раз." };
  }

  if (listingId !== null) {
    const owned = { id: listingId, sellerId: user.id, status: "PUBLISHED" as const };
    if (!await db.listing.findUnique({ where: owned, select: { id: true } })) {
      return { error: "Лот недоступен для редактирования" };
    }
    await db.$transaction([db.listing.update({
      where: owned,
      data: {
        ...parsed.data,
        images: savedImages.length ? { deleteMany: {}, create: savedImages } : undefined,
      },
    }), db.offer.updateMany({ where: { listingId, status: { in: ["PENDING_SELLER", "COUNTERED"] } }, data: { status: "CANCELLED" } })]);
    revalidatePath("/", "layout");
    redirect(`/listings/${listingId}`);
  }

  const listing = await db.$transaction(async (tx) => {
    const sellerRole = await tx.role.upsert({ where: { code: "SELLER" }, update: {}, create: { code: "SELLER" } });
    await tx.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: sellerRole.id } },
      update: {},
      create: { userId: user.id, roleId: sellerRole.id },
    });
    await tx.sellerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, shopName: `${user.name ?? "Продавец"} · GRSshop` },
    });
    return tx.listing.create({
      data: {
        ...parsed.data,
        sellerId: user.id,
        status: "PUBLISHED",
        publishedAt: new Date(),
        images: { create: savedImages },
      },
      select: { id: true },
    });
  });
  revalidatePath("/", "layout");
  redirect(`/listings/${listing.id}`);
}
