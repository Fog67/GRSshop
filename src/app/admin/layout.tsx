import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/server/auth/access";

const links = [["Обзор", "/admin"], ["Лоты", "/admin/listings"], ["Пользователи", "/admin/users"]];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="bg-[#f5f4f1]">
      <div className="border-b border-black/10 bg-[#181816] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">GRSshop / Управление</p><p className="mt-1 text-sm">Администратор: {admin.name}</p></div>
          <nav aria-label="Разделы админ-панели" className="flex gap-2 overflow-x-auto">{links.map(([label, href]) => <Link key={href} href={href} className="shrink-0 border border-white/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide transition hover:bg-white hover:text-black">{label}</Link>)}</nav>
        </div>
      </div>
      {children}
    </div>
  );
}
