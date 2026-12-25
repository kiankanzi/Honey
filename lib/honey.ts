import { latinDigits, type Both, type Lang } from "./i18n";

/**
 * Honey is graded by colour on the Pfund scale, measured in millimetres.
 * The bands below are the USDA colour classes; the swatches are our own approximations.
 */
export const PFUND_MAX = 130;

export const grades = [
  { name: { fa: "سفید آبگون", en: "Water white" }, upTo: 8, swatch: "#f7ecc4" },
  { name: { fa: "بسیار سفید", en: "Extra white" }, upTo: 17, swatch: "#f4e09a" },
  { name: { fa: "سفید", en: "White" }, upTo: 34, swatch: "#efca67" },
  { name: { fa: "کهربایی بسیار روشن", en: "Extra light amber" }, upTo: 50, swatch: "#e6ae3e" },
  { name: { fa: "کهربایی روشن", en: "Light amber" }, upTo: 85, swatch: "#d18a20" },
  { name: { fa: "کهربایی", en: "Amber" }, upTo: 114, swatch: "#a5531b" },
  { name: { fa: "کهربایی تیره", en: "Dark amber" }, upTo: PFUND_MAX, swatch: "#562512" },
] as const;

export const gradeFor = (mm: number) =>
  grades.find((g) => mm <= g.upTo) ?? grades[grades.length - 1];

export const scalePosition = (mm: number) =>
  Math.min(100, Math.max(0, (mm / PFUND_MAX) * 100));

/** Hard-edged bands, each as wide as the range it covers, pale where reading starts. */
export const scaleGradient = (lang: Lang) => `linear-gradient(to ${lang === "fa" ? "left" : "right"}, ${grades
  .map((g, i) => {
    const from = i === 0 ? 0 : grades[i - 1].upTo;
    return `${g.swatch} ${scalePosition(from)}% ${scalePosition(g.upTo)}%`;
  })
  .join(", ")})`;

/* ---------- light ---------- */

/**
 * Each honey lights the space around it. `glow` is where the light falls, `wall` is the rest.
 * The last two are dark enough that text on them has to be cream.
 */
const rooms = [
  { wall: "#f8edcb", glow: "#fffaea", tone: "light" },
  { wall: "#f7e4aa", glow: "#fff6da", tone: "light" },
  { wall: "#f4d68c", glow: "#fdeec2", tone: "light" },
  { wall: "#efc266", glow: "#fbe0a0", tone: "light" },
  { wall: "#e7a943", glow: "#f8d389", tone: "light" },
  { wall: "#7c3713", glow: "#a95626", tone: "dark" },
  { wall: "#371710", glow: "#64301c", tone: "dark" },
] as const;

/** For things that aren't graded by colour. */
const categoryRooms: Record<string, Room> = {
  honeycomb: { wall: "#f2cb70", glow: "#fce8b2", tone: "light" },
  "bee-products": { wall: "#ddd6b8", glow: "#f2edd8", tone: "light" },
  "gift-sets": { wall: "#1f4a48", glow: "#2f6a66", tone: "dark" },
};

export type Room = { wall: string; glow: string; tone: "light" | "dark" };

export function roomFor(p: { pfund: number | null; category?: { slug: string } }): Room {
  if (p.pfund != null) return rooms[grades.indexOf(gradeFor(p.pfund))];
  return categoryRooms[p.category?.slug ?? ""] ?? { wall: "#f0e4cd", glow: "#fdf8ee", tone: "light" };
}

/** Spread onto an element with the `room` class. */
export const roomProps = (room: Room) => ({
  "data-tone": room.tone,
  style: { "--wall": room.wall, "--glow": room.glow } as React.CSSProperties,
});

/* ---------- jars ---------- */

/** Jars photographed on a clear background, so they can stand in any room. */
const cutouts: Record<string, string> = {
  "acacia-honey": "/images/fa/cutout-acacia.webp",
  "lavender-honey": "/images/fa/cutout-lavender.webp",
  "honey-ginger-blend": "/images/fa/cutout-ginger.webp",
  "wildflower-raw-honey": "/images/fa/cutout-wildflower.webp",
  "chestnut-honey": "/images/fa/cutout-chestnut.webp",
  "forest-honey": "/images/fa/cutout-forest.webp",
};
export const cutoutFor = (slug: string): string | null => cutouts[slug] ?? null;
/** Every cut-out has these dimensions. */
export const JAR = { width: 760, height: 873 };

/** "Wildflower raw honey" is just "Wildflower" once the page has said it's about honey. */
export const shortName = (name: string) =>
  name
    .replace(/^عسل (خام )?(?!و )/, "")
    .replace(/( raw)? honey$/i, "")
    .replace(/^Honey and /i, "")
    .replace(/^./, (c) => c.toUpperCase());

/** Three ways to describe a colour by how it tastes. Same bands as the shop's colour filter. */
export const tasteOf = (mm: number) => (mm <= 34 ? "mild" : mm <= 85 ? "round" : "bold");

/* ---------- one colour from the scale ---------- */

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const stops = grades.map((g, i) => ({ at: ((i ? grades[i - 1].upTo : 0) + g.upTo) / 2 / PFUND_MAX, c: rgb(g.swatch) }));

/** The colour at a point along the scale, 0 to 1, blended between the grades. */
export function scaleColour(t: number) {
  const next = stops.findIndex((s) => s.at >= t);
  if (next === 0) return grades[0].swatch;
  if (next === -1) return grades[grades.length - 1].swatch;
  const [a, b] = [stops[next - 1], stops[next]];
  const k = (t - a.at) / (b.at - a.at);
  return `rgb(${a.c.map((v, i) => Math.round(v + (b.c[i] - v) * k)).join(" ")})`;
}

/* ---------- harvest ---------- */

export const months: Both<string[]> = {
  fa: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
/** Where the Persian year begins inside the other one: 21 March. */
const NOWRUZ = 2.67;

/**
 * When it comes in, read from the product's own origin text: «اوایل مرداد», "in late July from…".
 * `at` is a position in the year of that language, 0 to 12. Null if the text doesn't say, or if
 * it's a blend rather than a harvest.
 */
export function harvestOf(lang: Lang, origin: string): { label: string; at: number } | null {
  if (/\bblended\b|ترکیب/i.test(origin)) return null;
  const fa = new RegExp(`(?:(اوایل|هفتهٔ? اول|اواسط|نیمهٔ?|اواخر|هفتهٔ? آخر) )?(?<![\\u0600-\\u06ff])(${months.fa.join("|")})(?![\\u0600-\\u06ff])`).exec(origin);
  const en = fa ? null : new RegExp(`(?:(early|mid|late|last week of|first week of)[ -])?\\b(${months.en.join("|")})\\b`, "i").exec(origin);
  const m = fa ?? en;
  if (!m) return null;
  const from: Lang = fa ? "fa" : "en";
  const month = months[from].findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
  const part = !m[1] ? 0.5 : /اوایل|اول|early|first/i.test(m[1]) ? 0.15 : /اواخر|آخر|late|last/i.test(m[1]) ? 0.8 : 0.5;
  const word = { early: { fa: "اوایل ", en: "Early " }, mid: { fa: "اواسط ", en: "Mid " }, late: { fa: "اواخر ", en: "Late " } }[part < 0.5 ? "early" : part > 0.5 ? "late" : "mid"];
  const at = month + part;
  if (from === lang) return { label: `${m[1] ? word[lang] : ""}${months[lang][month]}`, at };
  // The text only exists in the other language, so the month is the one it mostly falls in.
  const moved = (at + (lang === "fa" ? -NOWRUZ : NOWRUZ) + 12) % 12;
  return { label: months[lang][Math.floor(moved)], at: moved };
}

/** 62 or «۶۲» from an address or a form, as a number. */
export const reading = (value: string) => Number(latinDigits(value));
