/** Search shared by the results page and the box in the header, so both always agree. */
export type SearchItem = {
  kind: "product" | "recipe" | "article";
  href: string;
  title: string;
  /** The short line under the title: a price, a cooking time, a reading time. */
  line: string;
  image: string;
  /** Everything that can be searched, in lower case. */
  text: string;
};

export const wordsOf = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);

/** Every word has to appear. A plural also finds its singular. */
export const hits = (words: string[], text: string) =>
  words.length > 0 &&
  words.every((w) => text.includes(w) || (w.length > 4 && w.endsWith("s") && text.includes(w.slice(0, -1))));

/** Matches in the title come first, in the order the shop lists them. */
export function searchItems(items: SearchItem[], q: string) {
  const words = wordsOf(q);
  const inTitle = (i: SearchItem) => (words.every((w) => i.title.toLowerCase().includes(w)) ? 0 : 1);
  return items.filter((i) => hits(words, i.text)).sort((a, b) => inTitle(a) - inTitle(b));
}
