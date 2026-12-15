import type { Metadata } from "next";
import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { formatDate } from "@/lib/format";
import { updateUserAction } from "@/modules/admin/actions";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Управление пользователями" };

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const users = await db.user.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {},
    include: { roles: { include: { role: true } }, _count: { select: { listings: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45">Доступ и безопасность</p>
      <h1 className="mt-2 text-3xl font-semibold uppercase tracking-[-0.04em] sm:text-4xl">Пользователи</h1>
      <form className="mt-7 flex flex-col gap-3 border border-black/10 bg-white p-4 sm:flex-row" action="/admin/users">
        <input type="search" name="q" defaultValue={q} placeholder="Имя или email" aria-label="Поиск пользователей" className="min-w-0 flex-1 border border-black/15 px-3 py-2.5 text-sm outline-none focus:border-black" />
        <button className="bg-black px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white">Найти</button>
      </form>
      <div className="mt-6 space-y-3">
        {users.map((user) => {
          const isAdmin = user.roles.some(({ role }) => role.code === "ADMIN");
          const isSelf = session?.user.id === user.id;
          return (
            <article key={user.id} className="border border-black/10 bg-white p-5">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{user.name}</h2>{isAdmin && <span className="bg-black px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Админ</span>}{user.isBlocked && <span className="bg-red-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-red-900">Заблокирован</span>}{isSelf && <span className="text-[10px] uppercase text-black/45">Это вы</span>}</div>
                  <p className="mt-1 break-all text-sm text-black/55">{user.email}</p>
                  <p className="mt-2 text-xs text-black/45">На сайте с {formatDate(user.createdAt)} · лотов: {user._count.listings}</p>
                </div>
                {!isSelf && <div className="flex flex-wrap gap-2">
                  <form action={updateUserAction}>
                    <input type="hidden" name="userId" value={user.id} /><input type="hidden" name="operation" value={isAdmin ? "remove-admin" : "make-admin"} />
                    <SubmitButton pendingLabel="Сохраняем…" className="border border-black px-4 py-2.5 text-xs font-semibold uppercase disabled:hidden">{isAdmin ? "Убрать админа" : "Сделать админом"}</SubmitButton>
                  </form>
                  <form action={updateUserAction}>
                    <input type="hidden" name="userId" value={user.id} /><input type="hidden" name="operation" value={user.isBlocked ? "unblock" : "block"} />
                    <SubmitButton pendingLabel="Сохраняем…" className={`px-4 py-2.5 text-xs font-semibold uppercase ${user.isBlocked ? "bg-black text-white" : "border border-red-900/30 text-red-900"}`}>{user.isBlocked ? "Разблокировать" : "Заблокировать"}</SubmitButton>
                  </form>
                </div>}
              </div>
              {isSelf && <p className="mt-4 border-t border-black/10 pt-3 text-xs text-black/45">Собственную блокировку и снятие роли администратора сервер запрещает.</p>}
            </article>
          );
        })}
        {users.length === 0 && <div className="border border-black/10 bg-white py-16 text-center"><h2 className="font-semibold">Пользователи не найдены</h2><Link href="/admin/users" className="mt-4 inline-block text-xs underline">Показать всех</Link></div>}
      </div>
    </main>
  );
}
