import { sizeFa } from "@/lib/format";
import { latinDigits } from "@/lib/i18n";

const units: Record<string, string> = { کیلوگرم: "kg", کیلو: "kg", گرم: "g", میلیلیتر: "ml", لیتر: "l" };
const PERSIAN_SIZE = /^(?:(\d+)\s*[×x*]\s*)?(یک|\d+(?:[.٫]\d+)?)\s*(کیلوگرم|کیلو|گرم|میلی[\u200c ]?لیتر|لیتر)$/i;

/** «۳ × ۲۵۰ گرم» is "3 × 250 g", which is how sizes are kept, so weights can be read from them. Null for anything else. */
export function sizeEn(text: string) {
  if (sizeFa(text)) return text.trim();
  const m = PERSIAN_SIZE.exec(latinDigits(text.trim()));
  if (!m) return null;
  const amount = m[2] === "یک" ? "1" : m[2].replace("٫", ".");
  return `${m[1] ? `${m[1]} × ` : ""}${amount} ${units[m[3].replace(/[\u200c ]/g, "")]}`;
}

/** What to store for a size that was named in one language or in both. */
export function sizeLabels(fa: string, en: string) {
  const label = en || sizeEn(fa) || fa;
  const translated = !fa || sizeEn(fa) === label || fa === sizeFa(label);
  return { label, labelFa: translated ? null : fa };
}

/** The other way round, for the form. */
export const sizeFields = (v: { label: string; labelFa: string | null }) => ({
  fa: v.labelFa ?? sizeFa(v.label) ?? "",
  en: v.label === v.labelFa ? "" : v.label,
});
