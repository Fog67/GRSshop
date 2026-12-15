import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { formatPrice } from "@/lib/format";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Админ-панель" };

export default async function AdminDashboardPage() {
  const [users, blockedUsers, published, withdrawn, originals, replicas, recentListings] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { isBlocked: true } }),
    db.listing.count({ where: { status: "PUBLISHED" } }),
    db.listing.count({ where: { status: "WITHDRAWN" } }),
    db.listing.count({ where: { authenticity: "ORIGINAL" } }),
    db.listing.count({ where: { authenticity: "REPLICA" } }),
    db.listing.findMany({ include: { brand: true, seller: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const stats = [
    ["Пользователи", users, `${blockedUsers} заблокировано`],
    ["Опубликованные лоты", published, `${withdrawn} снято с публикации`],
    ["Оригиналы", originals, "Во всех статусах"],
    ["Реплики", replicas, "Во всех статусах"],
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Состояние маркетплейса</p>
      <h1 className="mt-2 text-3xl font-semibold uppercase tracking-[-0.04em] sm:text-4xl">Обзор</h1>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value, note]) => <section key={label} className="border border-black/10 bg-white p-5"><h2 className="text-xs font-semibold uppercase tracking-wide text-black/50">{label}</h2><p className="mt-4 text-4xl font-semibold tracking-[-0.05em]">{value}</p><p className="mt-2 text-xs text-black/45">{note}</p></section>)}
      </div>
      <section className="mt-10 border border-black/10 bg-white">
        <div className="flex items-center justify-between border-b border-black/10 p-5"><h2 className="text-sm font-semibold uppercase tracking-wide">Последние лоты</h2><Link href="/admin/listings" className="flex items-center gap-2 text-xs font-semibold uppercase">Все лоты <ArrowIcon className="size-4" /></Link></div>
        <div>
          {recentListings.map((listing) => <div key={listing.id} className="grid gap-2 border-b border-black/10 p-5 last:border-0 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-xs font-bold uppercase tracking-wide text-black/45">{listing.brand.name} · {listing.seller.name}</p><p className="mt-1 text-sm font-medium">{listing.title}</p></div><p className="text-sm font-semibold">{formatPrice(Number(listing.price))}</p></div>)}
        </div>
      </section>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/admin/users" className="bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white">Управление пользователями</Link><Link href="/catalog" className="border border-black px-5 py-3 text-xs font-semibold uppercase tracking-wide">Открыть каталог</Link></div>
    </main>
  );
}
