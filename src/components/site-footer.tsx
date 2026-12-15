import Link from "next/link";

const links = [
  ["Все лоты", "/catalog"],
  ["Одежда", "/catalog?category=clothing"],
  ["Обувь", "/catalog?category=footwear"],
  ["Сумки", "/catalog?category=bags"],
  ["Аксессуары", "/catalog?category=accessories"],
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-black/10 bg-[#f4f2ee]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] lg:px-10 lg:py-14">
        <div>
          <Link href="/" className="font-display text-3xl font-semibold tracking-[-0.055em]">GRSshop</Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-black/55">Брендовые вещи с историей, новым владельцем и проверкой перед отправкой.</p>
        </div>
        <nav aria-label="Каталог в подвале" className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm sm:grid-cols-3 md:grid-cols-2">
          {links.map(([label, href]) => <Link key={href} href={href} className="hover:underline">{label}</Link>)}
        </nav>
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 border-t border-black/10 px-4 py-5 text-xs text-black/45 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <span>© 2026 GRSshop</span>
        <span>Маркетплейс брендовых Вещей</span>
      </div>
    </footer>
  );
}
