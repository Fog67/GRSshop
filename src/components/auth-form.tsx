"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/modules/auth/actions";

const inputClass = "mt-2 w-full border border-black/20 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-black/35 focus:border-black";
const labelClass = "block text-xs font-semibold uppercase tracking-[0.1em]";

export function LoginForm({ callbackUrl, reason }: { callbackUrl: string; reason?: string }) {
  const [state, action, pending] = useActionState(loginAction.bind(null, callbackUrl), {});
  return (
    <form action={action} className="mt-8">
      {reason === "cart" && <p className="mb-5 bg-[#f4f2ee] p-4 text-sm leading-6">Войдите или зарегистрируйтесь, чтобы добавить вещь в корзину.</p>}
      {state.error && <p role="alert" className="mb-5 border border-red-800/20 bg-red-50 p-4 text-sm text-red-900">{state.error}</p>}
      <label className={labelClass}>Email
        <input className={inputClass} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
      </label>
      <label className={`${labelClass} mt-5`}>Пароль
        <input className={inputClass} type="password" name="password" autoComplete="current-password" placeholder="Ваш пароль" required />
      </label>
      <button disabled={pending} className="mt-7 w-full bg-black px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-black/80 disabled:cursor-wait disabled:opacity-50">
        {pending ? "Входим…" : "Войти"}
      </button>
      <p className="mt-6 text-center text-sm text-black/55">Нет аккаунта? <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}${reason ? `&reason=${reason}` : ""}`} className="text-black underline underline-offset-4">Зарегистрироваться</Link></p>
    </form>
  );
}

export function RegisterForm({ callbackUrl, reason }: { callbackUrl: string; reason?: string }) {
  const [state, action, pending] = useActionState(registerAction.bind(null, callbackUrl), {});
  return (
    <form action={action} className="mt-8">
      {reason === "cart" && <p className="mb-5 bg-[#f4f2ee] p-4 text-sm leading-6">После регистрации вы вернётесь к выбранной вещи и сможете добавить её в корзину.</p>}
      {state.error && <p role="alert" className="mb-5 border border-red-800/20 bg-red-50 p-4 text-sm text-red-900">{state.error}</p>}
      <label className={labelClass}>Имя
        <input className={inputClass} name="name" autoComplete="name" placeholder="Как к вам обращаться" minLength={2} maxLength={60} required />
      </label>
      <label className={`${labelClass} mt-5`}>Email
        <input className={inputClass} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
      </label>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>Пароль
          <input className={inputClass} type="password" name="password" autoComplete="new-password" placeholder="Минимум 8 символов" minLength={8} maxLength={72} required />
        </label>
        <label className={labelClass}>Повторите пароль
          <input className={inputClass} type="password" name="confirmPassword" autoComplete="new-password" placeholder="Ещё раз" minLength={8} maxLength={72} required />
        </label>
      </div>
      <p className="mt-4 text-xs leading-5 text-black/45">Используйте буквы и хотя бы одну цифру. Подтверждение email не требуется.</p>
      <button disabled={pending} className="mt-7 w-full bg-black px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-black/80 disabled:cursor-wait disabled:opacity-50">
        {pending ? "Создаём аккаунт…" : "Создать аккаунт"}
      </button>
      <p className="mt-6 text-center text-sm text-black/55">Уже есть аккаунт? <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}${reason ? `&reason=${reason}` : ""}`} className="text-black underline underline-offset-4">Войти</Link></p>
    </form>
  );
}
