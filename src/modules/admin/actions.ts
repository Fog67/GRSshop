"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/access";
import { db } from "@/server/db";

export async function updateListingStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = z.object({
    listingId: z.string().min(1).max(100),
    operation: z.enum(["publish", "withdraw"]),
  }).safeParse({ listingId: formData.get("listingId"), operation: formData.get("operation") });
  if (!parsed.success) return;

  await db.$transaction(async (tx) => {
    const result = await tx.listing.updateMany({
      where: { id: parsed.data.listingId, status: parsed.data.operation === "publish" ? "WITHDRAWN" : "PUBLISHED" },
      data: parsed.data.operation === "publish"
        ? { status: "PUBLISHED", publishedAt: new Date() }
        : { status: "WITHDRAWN" },
    });
    if (!result.count) return;
    await tx.offer.updateMany({ where: { listingId: parsed.data.listingId, status: { in: ["PENDING_SELLER", "COUNTERED"] } }, data: { status: "CANCELLED" } });
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: parsed.data.operation === "publish" ? "LISTING_PUBLISHED" : "LISTING_WITHDRAWN",
        entityType: "Listing",
        entityId: parsed.data.listingId,
      },
    });
  });

  revalidatePath("/", "layout");
}

const userOperationSchema = z.object({
  userId: z.string().min(1).max(100),
  operation: z.enum(["block", "unblock", "make-admin", "remove-admin"]),
});

export async function updateUserAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = userOperationSchema.safeParse({ userId: formData.get("userId"), operation: formData.get("operation") });
  if (!parsed.success) return;
  if (admin.id === parsed.data.userId && ["block", "remove-admin"].includes(parsed.data.operation)) return;

  await db.$transaction(async (tx) => {
    if (parsed.data.operation === "block" || parsed.data.operation === "unblock") {
      await tx.user.update({ where: { id: parsed.data.userId }, data: { isBlocked: parsed.data.operation === "block" } });
      if (parsed.data.operation === "block") await tx.session.deleteMany({ where: { userId: parsed.data.userId } });
    } else {
      const role = await tx.role.upsert({ where: { code: "ADMIN" }, update: {}, create: { code: "ADMIN" } });
      if (parsed.data.operation === "make-admin") {
        await tx.userRole.upsert({
          where: { userId_roleId: { userId: parsed.data.userId, roleId: role.id } },
          update: {},
          create: { userId: parsed.data.userId, roleId: role.id },
        });
      } else {
        await tx.userRole.deleteMany({ where: { userId: parsed.data.userId, roleId: role.id } });
      }
    }
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: `USER_${parsed.data.operation.toUpperCase().replace("-", "_")}`,
        entityType: "User",
        entityId: parsed.data.userId,
      },
    });
  });

  revalidatePath("/", "layout");
}
