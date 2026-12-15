import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <p className="font-display text-7xl text-black/20">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">Страница не найдена</h1>
      <p className="mt-4 text-sm leading-6 text-black/55">Возможно, лот уже продан или ссылка устарела. В каталоге можно продолжить поиск по всем доступным вещам.</p>
      <Link href="/catalog" className="mt-7 bg-black px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white hover:bg-black/80">Перейти в каталог</Link>
    </main>
  );
}
