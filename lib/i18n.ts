/**
 * The shop speaks Persian at / and English at /en. Every page lives under app/[lang], and
 * next.config.ts rewrites the addresses without a language to the Persian ones.
 */
export const langs = ["fa", "en"] as const;
export type Lang = (typeof langs)[number];
export type Both<T = string> = Record<Lang, T>;

export const dirOf = (lang: Lang) => (lang === "fa" ? "rtl" : "ltr");
export const other = (lang: Lang): Lang => (lang === "fa" ? "en" : "fa");

/** "/shop" is "/shop" in Persian and "/en/shop" in English. Leaves other addresses alone. */
export function localPath(lang: Lang, href: string) {
  if (lang === "fa" || !href.startsWith("/") || href.startsWith("/experience")) return href;
  return href === "/" ? "/en" : `/en${href}`;
}

/** The address without its language, whether it's the one in the browser or the one behind it. */
export const barePath = (path: string) => path.replace(/^\/(fa|en)(?=\/|$)/, "") || "/";

/** Persian if there is any, English otherwise, or the other way round. */
export const pick = (lang: Lang, fa: string | null | undefined, en: string | null | undefined) =>
  (lang === "fa" ? fa || en : en || fa) ?? "";

/** `const t = two(lang)`, then `t("سبد", "Cart")`: both languages side by side where they are used. */
export const two = (lang: Lang) => <T,>(fa: T, en: T): T => (lang === "fa" ? fa : en);

/* ---------- numbers ---------- */

const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

/** Any digits a person might type, as 0 to 9. */
export const latinDigits = (s: string) =>
  s.replace(/[۰-۹٠-٩]/g, (d) => String(PERSIAN.indexOf(d) >= 0 ? PERSIAN.indexOf(d) : ARABIC.indexOf(d)));
/** Digits inside a text, in the script of its language. */
export const digits = (lang: Lang, s: string | number) =>
  lang === "fa" ? String(s).replace(/\d/g, (d) => PERSIAN[Number(d)]) : String(s);

const counts: Both<Intl.NumberFormat> = { fa: new Intl.NumberFormat("fa-IR"), en: new Intl.NumberFormat("en-US") };
/** ۱٬۲۵۰ or 1,250. */
export const number = (lang: Lang, n: number) => counts[lang].format(n);
