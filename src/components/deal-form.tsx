"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";

type Props = {
  listingId?: string;
  items?: { listingId: string; price: number; reservationId?: string }[];
  mode: "offer" | "seller" | "buyer" | "buy" | "review";
  offerId?: string;
  reservationId?: string;
  price?: number;
  minimum?: number;
};

const button = "bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white hover:bg-black/80 disabled:opacity-50";
const field = "w-full border border-black/25 bg-white p-3 text-sm";

export function DealForm({ listingId, items, mode, offerId, reservationId, price, minimum }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [digits, setDigits] = useState("");
  const buying = mode === "buy";
  const review = mode === "review";
  const seller = mode === "seller";
  const reply = seller || mode === "buyer";
  const label = items ? "Оформить заказ" : buying ? "Купить за " + formatPrice(price!) : "Предложить цену";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (busy || (reply && !action)) return;
    if (buying && digits !== "0000000000000000") return;
    const url = buying ? "orders" : review ? "reviews" : reply ? "offers/" + offerId + "/" + action : "offers";
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/" + url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items ? { items } : { listingId, reservationId,
          price: buying ? price : form.get("price") ? Number(form.get("price")) : undefined,
          ...(review && { rating: stars, text: form.get("text") }),
        }),
      });
      if (!response.ok) {
        setError((await response.json()).error || "Обновите страницу");
        return;
      }
      setOpen(false);
      if (items) router.push("/purchases");
      if (mode === "offer") router.push("/offers?tab=outgoing");
      router.refresh();
    } catch {
      setError("Не удалось получить ответ. Обновите страницу и проверьте результат.");
    } finally { setBusy(false); }
  }

  if (!open && !reply && !review) return <button className={buying ? button + " mt-3 w-full" : "mt-3 w-full border border-black py-3 text-sm font-medium"} onClick={() => setOpen(true)}>{label}</button>;
  return (
    <form onSubmit={submit} className="mt-4 space-y-3 bg-[#f5f4f1] p-4 text-sm">
      {buying && <>
        <strong>Демонстрационная оплата · {formatPrice(price!)}</strong>
        <p>Введите 16 нулей. Реальные данные карты не нужны. Списания не будет.</p>
        <input aria-label="Учебная карта" className={field} autoComplete="off" inputMode="numeric" placeholder="0000 0000 0000 0000"
          value={digits.match(/.{1,4}/g)?.join(" ") ?? ""} onChange={e => setDigits(e.target.value.replace(/[^0]/g, "").slice(0, 16))} />
        <button type="button" className="underline" onClick={() => setDigits("0".repeat(16))}>Заполнить тестовыми данными</button>
      </>}
      {review && <>
        <fieldset><legend className="font-semibold">Оцените товар</legend>
          {[1,2,3,4,5].map(n => <label key={n} className="cursor-pointer">
            <input type="radio" name="stars" required className="peer sr-only" value={n} aria-label={String(n)} checked={stars === n} onChange={() => setStars(n)} />
            <span className={"inline-block py-1 pr-2 text-3xl peer-focus-visible:outline " + (n <= stars ? "text-amber-600" : "text-black/25")}>★</span>
          </label>)}
        </fieldset>
        <textarea className={field} required maxLength={1000} rows={4} name="text" aria-label="Текст отзыва" placeholder="Что вам понравилось в товаре? Что стоит учесть?" />
      </>}
      {(mode === "offer" || (seller && open)) && <>
        <label className="block">{seller ? "Встречная цена" : "Ваша цена"}, ₽
          <input className={field + " mt-2"} type="number" name="price" min={minimum} max={price} required placeholder={String(minimum)} />
        </label>
        <p className="text-xs text-black/60">От {formatPrice(minimum!)} до {formatPrice(price!)}. На ответ даётся 72 часа.</p>
      </>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {reply && !open ? <>
          <button disabled={busy} className={button} value={seller ? "accept" : "counter/accept"}>Принять</button>
          <button disabled={busy} className="underline" value={seller ? "reject" : "counter/decline"}>Отклонить</button>
          {seller && minimum! <= price! && <button type="button" className="underline" onClick={() => setOpen(true)}>Встречная цена</button>}
        </> : <>
          <button disabled={busy || (buying && digits.length !== 16)} className={button} value="counter">
            {busy ? "Сохраняем…" : buying ? "Подтвердить покупку" : review ? "Опубликовать отзыв" : "Отправить предложение"}
          </button>
          {!review && <button type="button" onClick={() => setOpen(false)}>Отмена</button>}
        </>}
      </div>
    </form>
  );
}
