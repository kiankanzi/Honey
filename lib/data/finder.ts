import "server-only";
import { specOf, toCard } from "@/lib/card";
import type { FinderHoney } from "@/lib/finder";
import { cutoutFor } from "@/lib/honey";
import { getCatalog } from "./catalog";
import { getRecipes } from "./editorial";

/** Every honey that has a colour reading and a jar to show, from pale to dark. */
export async function getFinderHoneys(): Promise<FinderHoney[]> {
  const [catalog, recipes] = await Promise.all([getCatalog(), getRecipes()]);
  return catalog
    .filter((p) => p.pfund != null && cutoutFor(p.slug))
    .sort((a, b) => a.pfund! - b.pfund!)
    .map((p) => ({
      card: toCard(p),
      goodWith: specOf(p, "Good with") ?? "",
      texture: specOf(p, "Texture") ?? "",
      recipes: recipes.filter((r) => r.productSlug === p.slug).map(({ slug, title, category }) => ({ slug, title, category })),
    }));
}
