import "server-only";
import { toCard, type CardProduct } from "@/lib/card";
import { harvestOf, roomFor, type Room } from "@/lib/honey";
import type { Both, Lang } from "@/lib/i18n";
import type { ProductView } from "@/lib/types";
import type { RecipeView } from "./editorial";

export type Season = {
  title: string;
  when: string;
  /** Where in the year it begins, 0 to 12. The year starts in January, or in Farvardin. */
  start: number;
  text: string;
  image: string;
  alt: string;
  slug: string | null;
  room: Room;
};

/** The quiet months, when there is nothing to harvest. */
const quiet: { title: Both; when: Both; start: Both<number>; text: Both; image: string; alt: Both; room: Room }[] = [
  {
    title: { fa: "هیچ‌کس پر نمی‌زند", en: "Nothing flies" },
    when: { fa: "دی و بهمن", en: "January and February" },
    start: { fa: 9, en: 0 },
    text: {
      fa: "زنبورها دور ملکه جمع می‌شوند و از عسلی می‌خورند که خودشان نگه داشته‌اند. درِ کندو را باز نمی‌کنیم، چون هر سر زدن گرما را بیرون می‌برد.",
      en: "The colony packs into a ball around the queen and lives on the honey it kept back. We leave the lids on, because every look inside lets the warmth out.",
    },
    image: "/images/snow-path.webp",
    alt: { fa: "برف روی راهی میان درخت‌های بی‌برگ", en: "Snow lying along an avenue of bare trees" },
    room: { wall: "#e4e4d8", glow: "#f8f6ee", tone: "light" },
  },
  {
    title: { fa: "اولین پروازها", en: "First flights" },
    when: { fa: "از اولین روزهای گرم فروردین", en: "From the first mild days of March" },
    start: { fa: 0, en: 2 },
    text: {
      fa: "زنبورها برای گرده بیرون می‌آیند و کندو جان می‌گیرد. تماشای دهانهٔ کندو بیشترِ چیزهایی را که باید بدانیم نشان می‌دهد.",
      en: "The bees come out for pollen, and the hive starts to grow. Watching the entrance tells us most of what we need to know.",
    },
    image: "/images/bee-flower.webp",
    alt: { fa: "زنبوری روی یک گل", en: "A bumblebee on a flower" },
    room: { wall: "#dfdfbd", glow: "#f5f4df", tone: "light" },
  },
  {
    title: { fa: "باقی‌مانده مال خودشان است", en: "What’s left is theirs" },
    when: { fa: "مهر تا آذر", en: "September to December" },
    start: { fa: 6, en: 8.6 },
    text: {
      fa: "دهانهٔ کندوها را تنگ می‌کنیم و روی سقف‌ها وزنه می‌گذاریم. هرچه در قاب‌ها مانده مال زنبورهاست، و سالی که بار کم باشد هیچ برنمی‌داریم.",
      en: "The entrances get smaller and the roofs get a weight on them. Whatever is in the frames now belongs to the bees, and in a poor year that means we take nothing.",
    },
    image: "/images/hive-frame.webp",
    alt: { fa: "دستی که قابی از شانهٔ عسل را از کندو بیرون می‌آورد", en: "A hand lifting a frame of comb out of an open hive" },
    room: { wall: "#24463f", glow: "#3a655b", tone: "dark" },
  },
];

/** A year at the hives: each harvest at its time, with the quiet months around them. */
export function toYear(lang: Lang, catalog: ProductView[]): Season[] {
  const harvests = catalog.flatMap((p): Season[] => {
    const harvest = p.pfund != null && p.images[1] ? harvestOf(lang, p.origin) : null;
    if (!harvest) return [];
    return [{ title: p.short, when: harvest.label, start: harvest.at, text: p.origin, image: p.images[1].src, alt: p.images[1].alt, slug: p.slug, room: roomFor(p) }];
  });
  const resting = quiet.map((q): Season => ({ title: q.title[lang], when: q.when[lang], start: q.start[lang], text: q.text[lang], image: q.image, alt: q.alt[lang], slug: null, room: q.room }));
  return [...resting, ...harvests].sort((a, b) => a.start - b.start);
}

export type Meal = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  totalMinutes: number;
  image: string;
  alt: string;
  honey: CardProduct | null;
};

export function toMeal(r: RecipeView, catalog: ProductView[]): Meal {
  const honey = catalog.find((p) => p.slug === r.productSlug);
  return {
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category,
    categoryName: r.categoryName,
    totalMinutes: r.totalMinutes,
    image: r.cover.src,
    alt: r.cover.alt,
    honey: honey ? toCard(honey) : null,
  };
}
