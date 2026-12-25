/**
 * Honey is graded by colour on the Pfund scale, measured in millimetres.
 * The bands below are the USDA colour classes; the swatches are our own approximations.
 */
export const PFUND_MAX = 130;

export const grades = [
  { name: "Water white", upTo: 8, swatch: "#f7ecc4" },
  { name: "Extra white", upTo: 17, swatch: "#f4e09a" },
  { name: "White", upTo: 34, swatch: "#efca67" },
  { name: "Extra light amber", upTo: 50, swatch: "#e6ae3e" },
  { name: "Light amber", upTo: 85, swatch: "#d18a20" },
  { name: "Amber", upTo: 114, swatch: "#a5531b" },
  { name: "Dark amber", upTo: PFUND_MAX, swatch: "#562512" },
] as const;

export const gradeFor = (mm: number) =>
  grades.find((g) => mm <= g.upTo) ?? grades[grades.length - 1];

export const scalePosition = (mm: number) =>
  Math.min(100, Math.max(0, (mm / PFUND_MAX) * 100));

/** Hard-edged bands, each as wide as the range it covers. */
export const scaleGradient = `linear-gradient(to right, ${grades
  .map((g, i) => {
    const from = i === 0 ? 0 : grades[i - 1].upTo;
    return `${g.swatch} ${scalePosition(from)}% ${scalePosition(g.upTo)}%`;
  })
  .join(", ")})`;

/* ---------- rooms ---------- */

/**
 * Each honey lights the space around it. `glow` is where the light falls, `wall` is the rest.
 * The last two are dark enough that text on them has to be cream.
 */
const rooms = [
  { wall: "#faf1d3", glow: "#fffbee", tone: "light" },
  { wall: "#f8e8b2", glow: "#fff8e0", tone: "light" },
  { wall: "#f4d98e", glow: "#fdf0c6", tone: "light" },
  { wall: "#efc76c", glow: "#fbe3a6", tone: "light" },
  { wall: "#e8b04c", glow: "#f8d791", tone: "light" },
  { wall: "#7a3816", glow: "#a4552a", tone: "dark" },
  { wall: "#34170f", glow: "#5e2d1c", tone: "dark" },
] as const;

/** For things that aren't graded by colour. */
const categoryRooms: Record<string, Room> = {
  honeycomb: { wall: "#f1cf78", glow: "#fbe8b4", tone: "light" },
  "bee-products": { wall: "#dcd9c2", glow: "#f0eedd", tone: "light" },
  "gift-sets": { wall: "#263d30", glow: "#3b5746", tone: "dark" },
};

export type Room = { wall: string; glow: string; tone: "light" | "dark" };

export function roomFor(p: { pfund: number | null; category?: { slug: string } }): Room {
  if (p.pfund != null) return rooms[grades.indexOf(gradeFor(p.pfund))];
  return categoryRooms[p.category?.slug ?? ""] ?? { wall: "#efe9dc", glow: "#fbf9f4", tone: "light" };
}

/** Spread onto an element with the `room` class. */
export const roomProps = (room: Room) => ({
  "data-tone": room.tone,
  style: { "--wall": room.wall, "--glow": room.glow } as React.CSSProperties,
});

/* ---------- jars ---------- */

/** Jars photographed on a clear background, so they can stand in any room. */
const cutouts: Record<string, string> = {
  "acacia-honey": "/images/cutout-acacia.webp",
  "lavender-honey": "/images/cutout-lavender.webp",
  "honey-ginger-blend": "/images/cutout-ginger.webp",
  "wildflower-raw-honey": "/images/cutout-wildflower.webp",
  "chestnut-honey": "/images/cutout-chestnut.webp",
  "forest-honey": "/images/cutout-forest.webp",
};
export const cutoutFor = (slug: string): string | null => cutouts[slug] ?? null;
/** Every cut-out has these dimensions. */
export const JAR = { width: 760, height: 873 };

/** "Wildflower raw honey" is just "Wildflower" once the page has said it's about honey. */
export const shortName = (name: string) => name.replace(/( raw)? honey$/i, "").replace(/^Honey and /i, "").replace(/^./, (c) => c.toUpperCase());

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

export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * When it comes in, read from the product's own origin text: "Taken in late July from…",
 * "in the last week of May". `at` is a position in the year, 0 to 12. Null if the text doesn't say,
 * or if it's a blend rather than a harvest.
 */
export function harvestOf(origin: string): { label: string; at: number } | null {
  if (/\bblended\b/i.test(origin)) return null;
  const m = new RegExp(`(?:(early|mid|late|last week of|first week of)[ -])?\\b(${months.join("|")})\\b`, "i").exec(origin);
  if (m) {
    const month = months.findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
    const part = { early: 0.15, "first week of": 0.1, mid: 0.5, late: 0.8, "last week of": 0.85 }[m[1]?.toLowerCase() ?? ""];
    const word = /early|first/i.test(m[1] ?? "") ? "Early " : /late|last/i.test(m[1] ?? "") ? "Late " : /mid/i.test(m[1] ?? "") ? "Mid " : "";
    return { label: `${word}${months[month]}`, at: month + (part ?? 0.5) };
  }
  const season = /\b(spring|summer|autumn|winter)\b/i.exec(origin)?.[1].toLowerCase();
  if (!season) return null;
  return { label: season[0].toUpperCase() + season.slice(1), at: { spring: 3.5, summer: 6.5, autumn: 9.5, winter: 0.5 }[season]! };
}
