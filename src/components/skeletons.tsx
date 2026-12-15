function Block({ className }: { className: string }) {
  return <div className={`animate-pulse bg-black/[0.07] ${className}`} />;
}

export function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-12 sm:px-6 lg:px-10" aria-label="Загрузка главной страницы">
      <Block className="mx-auto h-4 w-44" /><Block className="mx-auto mt-4 h-8 w-72 max-w-full" />
      <div className="mt-10 grid gap-5 sm:grid-cols-3">{[0, 1, 2].map((item) => <Block key={item} className="aspect-[4/5]" />)}</div>
      <Block className="mt-20 h-8 w-56" />
      <ProductGridSkeleton count={4} />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => <div key={index}><Block className="aspect-[4/5]" /><Block className="mt-4 h-3 w-1/2" /><Block className="mt-3 h-4 w-4/5" /><Block className="mt-3 h-4 w-1/3" /></div>)}
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10" aria-label="Загрузка каталога">
      <Block className="h-4 w-56" /><Block className="mt-4 h-10 w-64" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[230px_1fr]">
        <div className="hidden lg:block">{[0, 1, 2, 3, 4, 5].map((item) => <Block key={item} className="mb-5 h-12 w-full" />)}</div>
        <div><Block className="h-10 w-full" /><ProductGridSkeleton /></div>
      </div>
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10" aria-label="Загрузка карточки товара">
      <Block className="h-4 w-64" />
      <div className="mt-8 grid gap-12 lg:grid-cols-2"><Block className="aspect-[4/5]" /><div><Block className="h-4 w-32" /><Block className="mt-5 h-12 w-4/5" /><Block className="mt-6 h-8 w-40" />{[0, 1, 2, 3, 4].map((item) => <Block key={item} className="mt-7 h-5 w-full" />)}</div></div>
    </div>
  );
}
