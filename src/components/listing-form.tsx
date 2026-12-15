"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { authenticityLabels, conditionLabels, genderLabels, styleLabels } from "@/lib/format";
import { saveListingAction } from "@/modules/listings/actions";

type Options = {
  brands: { id: string; name: string }[];
  categories: { id: string; name: string; children: { id: string; name: string }[] }[];
};

const inputClass = "mt-2 w-full border border-black/20 bg-white px-3.5 py-3 text-sm normal-case tracking-normal outline-none placeholder:text-black/35 focus:border-black";
const labelClass = "block text-xs font-semibold uppercase tracking-[0.08em]";

type InitialListing = {
  id: string;
  price: string;
  photos: string[];
} & Record<"title" | "description" | "size" | "color" | "material" | "brandId" | "categoryId" | "style" | "gender" | "condition" | "authenticity", string>;

export function ListingForm({ options, initial }: { options: Options; initial?: InitialListing }) {
  const [state, action, pending] = useActionState(saveListingAction.bind(null, initial?.id ?? null), {});
  const [previews, setPreviews] = useState<string[]>([]);

  const photos = previews.length ? previews : initial?.photos ?? [];
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  return (
    <form action={action} className="mt-9">
      {state.error && <p role="alert" className="mb-6 border border-red-800/20 bg-red-50 p-4 text-sm text-red-900">{state.error}</p>}

      <section className="border border-black/10 bg-[#faf9f7] p-5 sm:p-7">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em]">01. О вещи</h2>
        <div className="mt-6 grid gap-5">
          <label className={labelClass}>Название
            <input name="title" defaultValue={initial?.title} className={inputClass} placeholder="Например, шерстяной свитер relaxed fit" minLength={5} maxLength={100} required />
          </label>
          <label className={labelClass}>Описание
            <textarea name="description" defaultValue={initial?.description} className={`${inputClass} min-h-36 resize-y leading-6`} placeholder="Опишите модель, посадку, дефекты и комплектацию" minLength={30} maxLength={3000} required />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>Бренд
              <select name="brandId" className={inputClass} defaultValue={initial?.brandId ?? ""} required>
                <option value="" disabled>Выберите бренд</option>
                {options.brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
              </select>
            </label>
            <label className={labelClass}>Категория
              <select name="categoryId" className={inputClass} defaultValue={initial?.categoryId ?? ""} required>
                <option value="" disabled>Выберите категорию</option>
                {options.categories.map((category) => (
                  <optgroup key={category.id} label={category.name}>
                    <option value={category.id}>{category.name}</option>
                    {category.children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="mt-5 border border-black/10 bg-[#faf9f7] p-5 sm:p-7">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em]">02. Характеристики</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>Тип товара
            <select name="authenticity" className={inputClass} defaultValue={initial?.authenticity ?? "ORIGINAL"} required>
              {Object.entries(authenticityLabels).map(([value, label]) => <option key={value} value={value}>{label.toUpperCase()}</option>)}
            </select>
          </label>
          <label className={labelClass}>Стиль
            <select name="style" className={inputClass} defaultValue={initial?.style ?? "CASUAL"} required>
              {Object.entries(styleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={labelClass}>Состояние
            <select name="condition" className={inputClass} defaultValue={initial?.condition ?? "EXCELLENT"} required>
              {Object.entries(conditionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={labelClass}>Пол
            <select name="gender" className={inputClass} defaultValue={initial?.gender ?? "UNISEX"} required>
              {Object.entries(genderLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={labelClass}>Размер
            <input name="size" defaultValue={initial?.size} className={inputClass} placeholder="M, 42 или ONE SIZE" maxLength={30} required />
          </label>
          <label className={labelClass}>Цвет
            <input name="color" defaultValue={initial?.color} className={inputClass} placeholder="Чёрный" maxLength={50} required />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>Материал
            <input name="material" defaultValue={initial?.material} className={inputClass} placeholder="Например, 100% шерсть" maxLength={100} required />
          </label>
        </div>
        <p className="mt-5 text-xs leading-5 text-black/45">Выбирайте «Реплика», если вещь не является оригинальной продукцией бренда. Этот признак будет заметно указан в карточке лота.</p>
      </section>

      <section className="mt-5 border border-black/10 bg-[#faf9f7] p-5 sm:p-7">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em]">03. Фотографии и цена</h2>
        <label className={`${labelClass} mt-6`}>Фотографии
          <input
            name="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            required={!initial}
            className="mt-3 block w-full cursor-pointer border border-dashed border-black/25 bg-white p-5 text-sm normal-case tracking-normal file:mr-4 file:border-0 file:bg-black file:px-4 file:py-2.5 file:text-xs file:font-semibold file:uppercase file:text-white"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              const invalid = files.length > 10 || files.reduce((total, file) => total + file.size, 0) > 4000000;
              event.target.setCustomValidity(invalid ? "Выберите до 10 фото общим размером до 4 МБ" : "");
              if (invalid) {
                event.target.reportValidity();
                setPreviews([]);
                return;
              }
              setPreviews(files.map(URL.createObjectURL));
            }}
          />
        </label>
        <p className="mt-3 text-xs leading-5 text-black/45">{initial && "Новые файлы заменят все текущие фото. Без выбора файлов фото сохранятся. "}До 10 файлов JPG, PNG или WebP, всего до 4 МБ. Первая фотография станет обложкой.</p>
        {photos.length > 0 && <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5">{photos.map((src, index) => <div key={index} className="relative aspect-[4/5] overflow-hidden bg-[#efede8]"><Image src={src} alt={`Выбранное фото ${index + 1}`} fill sizes="140px" unoptimized className="object-cover" />{index === 0 && <span className="absolute bottom-1 left-1 bg-black px-2 py-1 text-[9px] uppercase text-white">Обложка</span>}</div>)}</div>}
        <label className={`${labelClass} mt-6 max-w-sm`}>Цена, ₽
          <input name="price" defaultValue={initial?.price} type="number" min="1" max="100000000" step="1" className={inputClass} placeholder="12900" required />
        </label>
      </section>

      <button disabled={pending} className="mt-7 w-full bg-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-black/80 disabled:cursor-wait disabled:opacity-55">
        {pending ? "Сохраняем…" : initial ? "Сохранить изменения" : "Опубликовать лот"}
      </button>
      <p className="mt-3 text-center text-xs text-black/45">После проверки полей лот сразу появится в каталоге.</p>
    </form>
  );
}
