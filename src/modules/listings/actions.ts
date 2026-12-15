"use server";

import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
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

async function saveImages(files: File[], directory: string) {
  await mkdir(directory, { recursive: true });
  const images = [];
  for (const [index, file] of files.entries()) {
    const id = randomUUID();
    const filename = `${id}.jpg`;
    const thumbnailFilename = `${id}-thumb.jpg`;
    const input = Buffer.from(await file.arrayBuffer());
    await sharp(input).rotate().resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(path.join(directory, filename));
    await sharp(input).rotate().resize({ width: 640, height: 800, fit: "cover" }).jpeg({ quality: 82 }).toFile(path.join(directory, thumbnailFilename));
    images.push({ filename, thumbnailFilename, isCover: index === 0, sortOrder: index });
  }
  return images;
}

export async function createListingAction(_previous: ListingFormState, formData: FormData): Promise<ListingFormState> {
  const user = await requireUser("/listings/new");
  const parsed = listingSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте поля формы" };

  const files = formData.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (files.length < 1 || files.length > 10) return { error: "Добавьте от 1 до 10 фотографий" };
  if (files.some((file) => !allowedImageTypes.has(file.type))) return { error: "Поддерживаются только JPG, PNG и WebP" };
  if (files.some((file) => file.size > 10 * 1024 * 1024)) return { error: "Каждая фотография должна быть не больше 10 МБ" };

  const [brand, category] = await Promise.all([
    db.brand.findFirst({ where: { id: parsed.data.brandId, isActive: true }, select: { id: true } }),
    db.category.findFirst({ where: { id: parsed.data.categoryId, isActive: true }, select: { id: true } }),
  ]);
  if (!brand || !category) return { error: "Выбранный бренд или категория недоступны" };

  const uploadId = randomUUID();
  const directory = path.join(process.cwd(), "uploads", uploadId);
  let savedImages: Awaited<ReturnType<typeof saveImages>>;
  try {
    savedImages = await saveImages(files, directory);
  } catch {
    await rm(directory, { recursive: true, force: true });
    return { error: "Не удалось обработать фотографии. Проверьте файлы и попробуйте ещё раз." };
  }

  let listingId: string;
  try {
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
          images: {
            create: savedImages.map((image) => ({
              url: `/uploads/${uploadId}/${image.filename}`,
              thumbnailUrl: `/uploads/${uploadId}/${image.thumbnailFilename}`,
              isCover: image.isCover,
              sortOrder: image.sortOrder,
            })),
          },
        },
        select: { id: true },
      });
    });
    listingId = listing.id;
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }

  revalidatePath("/", "layout");
  redirect(`/listings/${listingId}`);
}
