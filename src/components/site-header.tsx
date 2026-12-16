import Link from "next/link";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { logoutAction } from "@/modules/auth/actions";
import { BagIcon, SearchIcon, UserIcon } from "./icons";

const navigation = [
  ["Каталог", "/catalog"],
  ["Casual", "/catalog?style=CASUAL"],
  ["Nefor", "/catalog?style=NEFOR"],
  ["Opium", "/catalog?style=OPIUM"],
];

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;
  const cartCount = user
    ? await db.cartItem.count({ where: { cart: { userId: user.id }, listing: { OR: [
      { status: "PUBLISHED" },
      { status: "RESERVED", reservations: { some: { buyerId: user.id, status: "ACTIVE", expiresAt: { gt: new Date() } } } },
    ] } } })
    : 0;

  return (
    <header className="relative z-40 border-b border-black/10 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-4 pt-5 sm:px-6 lg:px-10 lg:pb-0 lg:pt-7">
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="font-display text-[2rem] font-semibold leading-none tracking-[-0.055em] sm:text-[2.5rem] lg:col-start-2 lg:text-[2.75rem]">GRSshop</Link>
          <div className="flex items-center justify-end gap-3 sm:gap-4">
            <form action="/catalog" className="hidden w-full max-w-[230px] items-center gap-2 border-b border-black/25 px-1 pb-2 lg:flex">
              <input type="search" name="q" placeholder="Товар, бренд, описание" aria-label="Поиск по каталогу" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-black/45" />
              <button type="submit" aria-label="Найти" className="p-1 transition-opacity hover:opacity-50"><SearchIcon className="size-4" /></button>
            </form>
            <Link href="/listings/new" className="hidden border border-black px-3 py-2 text-[11px] font-semibold uppercase tracking-wide transition hover:bg-black hover:text-white sm:block">Продать</Link>
            <Link href="/cart" aria-label={`Корзина, товаров: ${cartCount}`} className="relative p-1.5 transition-opacity hover:opacity-50">
              <BagIcon className="size-5" />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-black px-1 py-0.5 text-[9px] font-bold leading-none text-white">{cartCount}</span>}
            </Link>
            {user ? (
              <details className="relative">
                <summary aria-label={`Аккаунт ${user.name}`} className="flex cursor-pointer list-none items-center gap-2 p-1.5"><UserIcon className="size-5" /><span className="hidden max-w-24 truncate text-xs xl:block">{user.name}</span></summary>
                <div className="absolute right-0 top-full z-50 mt-2 w-52 border border-black/10 bg-white p-2 shadow-xl">
                  <p className="truncate px-3 pb-2 pt-2 text-xs text-black/45">{user.email}</p>
                  <Link href="/offers" className="block px-3 py-2.5 text-sm hover:bg-black/5">Мои торги</Link>
                  <Link href="/purchases" className="block px-3 py-2.5 text-sm hover:bg-black/5">Покупки</Link>
                  <Link href="/sales" className="block px-3 py-2.5 text-sm hover:bg-black/5">Продажи</Link>
                  <Link href="/reviews" className="block px-3 py-2.5 text-sm hover:bg-black/5">Отзывы</Link>
                  <Link href="/listings" className="block px-3 py-2.5 text-sm hover:bg-black/5">Мои лоты</Link>
                  <Link href="/listings/new" className="block px-3 py-2.5 text-sm hover:bg-black/5">Создать лот</Link>
                  {user.roles.includes("ADMIN") && <Link href="/admin" className="block px-3 py-2.5 text-sm font-semibold hover:bg-black/5">Админ-панель</Link>}
                  <form action={logoutAction} className="mt-1 border-t border-black/10 pt-1">
                    <button type="submit" className="w-full px-3 py-2.5 text-left text-sm hover:bg-black/5">Выйти</button>
                  </form>
                </div>
              </details>
            ) : <Link href="/login" className="flex items-center gap-2 p-1.5 text-xs font-medium"><UserIcon className="size-5" /><span className="hidden xl:inline">Войти</span></Link>}
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between gap-5 lg:mt-7 lg:justify-center">
          <nav aria-label="Основная навигация" className="flex gap-5 overflow-x-auto pb-1 text-[13px] font-medium sm:gap-8 lg:pb-5">
            {navigation.map(([label, href]) => <Link key={href} href={href} className="shrink-0 transition-opacity hover:opacity-45">{label}</Link>)}
            <Link href="/listings/new" className="shrink-0 font-semibold sm:hidden">Продать</Link>
          </nav>
          <form action="/catalog" className="flex min-w-0 flex-1 items-center gap-2 border-b border-black/25 pb-1 lg:hidden">
            <input type="search" name="q" placeholder="Поиск" aria-label="Поиск по каталогу" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-black/45" />
            <button type="submit" aria-label="Найти" className="p-1"><SearchIcon className="size-5" /></button>
          </form>
        </div>
      </div>
    </header>
  );
}
