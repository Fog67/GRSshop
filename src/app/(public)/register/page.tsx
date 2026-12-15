import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth-form";
import { safeCallbackUrl } from "@/lib/navigation";
import { auth } from "@/server/auth";

export const metadata: Metadata = { title: "Регистрация" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  const session = await auth();
  if (session?.user) redirect(callbackUrl);

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-10">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Ваш гардероб начинается здесь</p>
        <h1 className="mt-3 text-4xl font-semibold uppercase tracking-[-0.045em]">Создать аккаунт</h1>
        <p className="mt-5 max-w-md text-sm leading-7 text-black/55">Один аккаунт для покупок и продаж. После регистрации вы сразу сможете добавлять вещи в корзину и публиковать лоты.</p>
      </div>
      <div className="border border-black/10 bg-[#faf9f7] p-6 sm:p-8">
        <RegisterForm callbackUrl={callbackUrl} reason={typeof params.reason === "string" ? params.reason : undefined} />
      </div>
    </main>
  );
}
