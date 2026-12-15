"use client";

import { useEffect } from "react";

export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center" role="alert">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">Что-то пошло не так</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">Не удалось загрузить страницу</h1>
      <p className="mt-4 text-sm leading-6 text-black/55">Проверьте подключение и попробуйте ещё раз. Каталог и выбранные параметры поиска останутся доступны.</p>
      <button type="button" onClick={retry} className="mt-7 bg-black px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white hover:bg-black/80">Повторить</button>
    </div>
  );
}
