import "server-only";
import type { MealRecipe } from "@/components/store/meals";
import type { Place } from "@/components/store/origins";
import type { Season } from "@/components/store/year";
import { toCard } from "@/lib/card";
import { harvestOf, roomFor, shortName } from "@/lib/honey";
import type { ProductView } from "@/lib/types";
import type { RecipeView } from "./editorial";

/** Single-flower honeys and where they stand, in the order the year brings them. */
export function toPlaces(catalog: ProductView[]): Place[] {
  return catalog
    .flatMap((p) => {
      const harvest = p.pfund != null && p.images[1] ? harvestOf(p.origin) : null;
      if (!harvest) return [];
      return [{ at: harvest.at, place: { slug: p.slug, name: shortName(p.name), when: harvest.label, text: p.origin, image: p.images[1].src, alt: p.images[1].alt } }];
    })
    .sort((a, b) => a.at - b.at)
    .map((x) => x.place);
}

/** The quiet months, when there is nothing to harvest. */
const quiet: Season[] = [
  {
    title: "Nothing flies",
    when: "January and February",
    start: 0,
    text: "The colony packs into a ball around the queen and lives on the honey it kept back. We leave the lids on, because every look inside lets the warmth out.",
    image: "/images/snow-path.webp",
    alt: "Snow lying along an avenue of bare trees",
    slug: null,
    room: { wall: "#e4e6dc", glow: "#f7f6f0", tone: "light" },
  },
  {
    title: "First flights",
    when: "From the first mild days of March",
    start: 2,
    text: "The bees come out for pollen, and the hive starts to grow. Watching the entrance tells us most of what we need to know.",
    image: "/images/bee-flower.webp",
    alt: "A bumblebee on a flower",
    slug: null,
    room: { wall: "#dfe0c4", glow: "#f4f3e0", tone: "light" },
  },
  {
    title: "What’s left is theirs",
    when: "September to December",
    start: 8.6,
    text: "The entrances get smaller and the roofs get a weight on them. Whatever is in the frames now belongs to the bees, and in a poor year that means we take nothing.",
    image: "/images/hive-frame.webp",
    alt: "A hand lifting a frame of comb out of an open hive",
    slug: null,
    room: { wall: "#263d30", glow: "#3b5746", tone: "dark" },
  },
];

/** A year at the hives: each harvest at its time, with the quiet months around them. */
export function toYear(catalog: ProductView[]): Season[] {
  const harvests = catalog.flatMap((p): Season[] => {
    const harvest = p.pfund != null && p.images[1] ? harvestOf(p.origin) : null;
    if (!harvest) return [];
    return [{ title: shortName(p.name), when: harvest.label, start: harvest.at, text: p.origin, image: p.images[1].src, alt: p.images[1].alt, slug: p.slug, room: roomFor(p) }];
  });
  return [...quiet, ...harvests].sort((a, b) => a.start - b.start);
}

export function toMeal(r: RecipeView, catalog: ProductView[]): MealRecipe {
  const honey = catalog.find((p) => p.slug === r.productSlug);
  return {
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category,
    totalMinutes: r.totalMinutes,
    image: r.cover.src,
    alt: r.cover.alt,
    honey: honey ? toCard(honey) : null,
  };
}
