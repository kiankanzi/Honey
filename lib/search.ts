import { latinDigits } from "./i18n";

/** Search shared by the results page and the box in the header, so both always agree. */
export type SearchItem = {
  kind: "product" | "recipe" | "article";
  href: string;
  title: string;
  /** The short line under the title: a price, a cooking time, a reading time. */
  line: string;
  image: string;
  /** Everything that can be searched, folded, in both languages. */
  text: string;
};

/**
 * One spelling for everything that looks the same: Arabic ي and ك, half-spaces, vowel marks,
 * Persian digits. Without this a search for «گل های» would miss «گل‌های».
 */
export const fold = (s: string) =>
  latinDigits(s)
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة|ۀ|هٔ/g, "ه")
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[\u200c\u200f\u200e\s]+/g, " ")
    .trim();

export const wordsOf = (q: string) => fold(q).split(" ").filter(Boolean);

/** Every word has to appear. A plural also finds its singular. */
export const hits = (words: string[], text: string) =>
  words.length > 0 &&
  words.every((w) => {
    if (text.includes(w)) return true;
    if (w.length > 4 && w.endsWith("s")) return text.includes(w.slice(0, -1));
    if (w.length > 4 && w.endsWith("ها") && text.includes(w.slice(0, -2))) return true;
    // «گلهای» typed as one word for «گل‌های».
    return w.length > 3 && /[\u0600-\u06ff]/.test(w) && text.replaceAll(" ", "").includes(w);
  });

/** Matches in the title come first, in the order the shop lists them. */
export function searchItems(items: SearchItem[], q: string) {
  const words = wordsOf(q);
  const inTitle = (i: SearchItem) => (words.every((w) => fold(i.title).includes(w)) ? 0 : 1);
  return items.filter((i) => hits(words, i.text)).sort((a, b) => inTitle(a) - inTitle(b));
}
