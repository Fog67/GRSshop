import type { Authenticity, Gender, ItemCondition, ListingStatus, Style } from "@prisma/client";

const priceFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export const conditionLabels: Record<ItemCondition, string> = {
  NEW: "Новое",
  EXCELLENT: "Отличное",
  GOOD: "Хорошее",
  FAIR: "Удовлетворительное",
};

export const genderLabels: Record<Gender, string> = {
  WOMEN: "Женское",
  MEN: "Мужское",
  UNISEX: "Унисекс",
};

export const styleLabels: Record<Style, string> = {
  CASUAL: "Casual",
  NEFOR: "Nefor",
  OPIUM: "Opium",
};

export const authenticityLabels: Record<Authenticity, string> = {
  ORIGINAL: "Оригинал",
  REPLICA: "Реплика",
};

export const listingStatusLabels: Record<ListingStatus, string> = {
  DRAFT: "Черновик",
  IN_MODERATION: "На модерации",
  CHANGES_REQUESTED: "Нужны изменения",
  PUBLISHED: "Опубликован",
  REJECTED: "Отклонён",
  RESERVED: "Зарезервирован",
  SOLD: "Продан",
  WITHDRAWN: "Снят с публикации",
};

export function formatPrice(price: number | string) {
  return priceFormatter.format(Number(price));
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
