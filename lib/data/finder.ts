import "server-only";
import { toCard } from "@/lib/card";
import type { FinderHoney } from "@/lib/finder";
import { cutoutFor, harvestOf } from "@/lib/honey";
import type { Lang } from "@/lib/i18n";
import { getCatalog } from "./catalog";
import { getRecipes } from "./editorial";

/** Every honey that has a colour reading and a jar to show, from pale to dark. */
export async function getFinderHoneys(lang: Lang): Promise<FinderHoney[]> {
  const [catalog, recipes] = await Promise.all([getCatalog(lang), getRecipes(lang)]);
  const named = (p: (typeof catalog)[number], names: RegExp) => p.specs.find((s) => names.test(s.label))?.value ?? "";
  return catalog
    .filter((p) => p.pfund != null && cutoutFor(p.slug))
    .sort((a, b) => a.pfund! - b.pfund!)
    .map((p) => ({
      card: toCard(p),
      goodWith: named(p, /good with|همراه/i),
      texture: named(p, /texture|بافت/i),
      words: p.words,
      recipes: recipes.filter((r) => r.productSlug === p.slug).map(({ slug, title, category }) => ({ slug, title, category })),
      harvest: harvestOf(lang, p.origin),
    }));
}
