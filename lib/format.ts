import { digits, number, type Both, type Lang } from "./i18n";

/* ---------- money ---------- */

/** Prices are whole toman in both languages. */
export const money = (lang: Lang, toman: number) => `${number(lang, toman)} ${lang === "fa" ? "تومان" : "toman"}`;

/** Orders from before the shop sold in toman are in US cents. */
export function orderMoney(lang: Lang, amount: number, currency: "USD" | "IRT") {
  if (currency === "IRT") return money(lang, amount);
  return new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US", { style: "currency", currency: "USD" }).format(amount / 100);
}

/* ---------- dates ---------- */

const date = (locale: string, month: "long" | "short") =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month, year: "numeric", timeZone: "Asia/Tehran" });
const long: Both<Intl.DateTimeFormat> = { fa: date("fa-IR-u-ca-persian", "long"), en: date("en-GB", "long") };
const short: Both<Intl.DateTimeFormat> = { fa: date("fa-IR-u-ca-persian", "short"), en: date("en-GB", "short") };
/** ۱۷ آذر ۱۴۰۵, or 8 December 2026. */
export const longDate = (lang: Lang, d: Date | number) => long[lang].format(d);
export const shortDate = (lang: Lang, d: Date | number) => short[lang].format(d);

export function minutes(lang: Lang, total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (lang === "fa") return digits(lang, [h && `${h} ساعت`, m && `${m} دقیقه`].filter(Boolean).join(" و ") || "۰ دقیقه");
  return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ") || "0 min";
}

/* ---------- text ---------- */

/** What was typed with empty lines between, as separate paragraphs. */
export const paragraphs = (text: string) => text.replace(/\r/g, "").trim().split(/\n{2,}/);

/* ---------- counts ---------- */

/** Persian nouns stay singular after a number: ۳ محصول. */
export const count = (lang: Lang, n: number, fa: string, en: string, many = `${en}s`) =>
  lang === "fa" ? `${number(lang, n)} ${fa}` : `${number(lang, n)} ${n === 1 ? en : many}`;

export const readingMinutes = (text: string) => Math.max(1, Math.round(text.trim().split(/\s+/).length / 220));

/* ---------- slugs ---------- */

const LETTERS: Record<string, string> = {
  آ: "a", ا: "a", أ: "a", إ: "e", ب: "b", پ: "p", ت: "t", ث: "s", ج: "j", چ: "ch", ح: "h", خ: "kh", د: "d", ذ: "z", ر: "r", ز: "z", ژ: "zh",
  س: "s", ش: "sh", ص: "s", ض: "z", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "gh", ک: "k", ك: "k", گ: "g", ل: "l", م: "m", ن: "n", و: "v",
  ه: "h", ة: "h", ی: "i", ي: "i", ئ: "i", ؤ: "o", ء: "",
};
/** An address in plain letters. Persian is spelled out, so it survives being copied into a message. */
export const slugify = (text: string) =>
  text
    .replace(/[\u0600-\u06ff]/g, (c) => LETTERS[c] ?? (/[۰-۹]/.test(c) ? String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)) : " "))
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/* ---------- sizes ---------- */

const SIZE = /^(?:(\d+)\s*×\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|l)$/i;
const units: Record<string, string> = { kg: "کیلوگرم", g: "گرم", ml: "میلی‌لیتر", l: "لیتر" };

/** "3 × 250 g" is «۳ × ۲۵۰ گرم». Null for a label that isn't a size. */
export function sizeFa(label: string) {
  const m = SIZE.exec(label.trim());
  if (!m) return null;
  const amount = m[2] === "1" && m[3].toLowerCase() === "kg" ? "یک" : digits("fa", m[2]);
  return `${m[1] ? `${digits("fa", m[1])} × ` : ""}${amount} ${units[m[3].toLowerCase()]}`;
}

/** The weight a size label describes: "500 g", "1 kg", "3 × 250 g". Null for anything else. */
export function gramsIn(label: string) {
  const m = SIZE.exec(label.trim());
  const unit = m?.[3].toLowerCase();
  return m && (unit === "kg" || unit === "g") ? Number(m[1] ?? 1) * Number(m[2]) * (unit === "kg" ? 1000 : 1) : null;
}

/** What 100 g costs, rounded to the nearest hundred toman, so sizes can be compared. */
export function perHundred(lang: Lang, toman: number, grams: number | null) {
  if (!grams) return null;
  const each = money(lang, Math.round(((toman / grams) * 100) / 100) * 100);
  return lang === "fa" ? `هر ۱۰۰ گرم ${each}` : `${each} per 100 g`;
}

export const orderStatusLabel: Both<Record<string, string>> = {
  fa: {
    awaiting_payment: "در انتظار پرداخت",
    paid: "پرداخت‌شده",
    packed: "بسته‌بندی‌شده",
    shipped: "ارسال‌شده",
    delivered: "تحویل‌شده",
    cancelled: "لغوشده",
  },
  en: {
    awaiting_payment: "Awaiting payment",
    paid: "Paid",
    packed: "Packed",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  },
};
