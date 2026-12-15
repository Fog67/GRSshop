"use server";

import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { safeCallbackUrl } from "@/lib/navigation";
import { signIn, signOut } from "@/server/auth";
import { db } from "@/server/db";

export type AuthFormState = { error?: string };

const loginSchema = z.object({
  email: z.email("Введите корректный email").trim().toLowerCase(),
  password: z.string().min(1, "Введите пароль").max(72),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя — минимум 2 символа").max(60),
  email: z.email("Введите корректный email").trim().toLowerCase(),
  password: z.string().min(8, "Пароль должен содержать минимум 8 символов").max(72)
    .regex(/[A-Za-zА-Яа-я]/, "Добавьте в пароль букву")
    .regex(/\d/, "Добавьте в пароль цифру"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Пароли не совпадают",
});

export async function loginAction(callbackUrl: string, _previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте введённые данные" };

  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Неверный email или пароль. Если аккаунт заблокирован, обратитесь к администратору." };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect(safeCallbackUrl(callbackUrl));
}

export async function registerAction(callbackUrl: string, _previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте введённые данные" };

  try {
    await db.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await bcrypt.hash(parsed.data.password, 12),
        cart: { create: {} },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Пользователь с таким email уже зарегистрирован" };
    }
    throw error;
  }

  await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirect: false });
  revalidatePath("/", "layout");
  redirect(safeCallbackUrl(callbackUrl));
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
