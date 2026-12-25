import type { Metadata } from "next";
import { ByAddress } from "@/components/store/address";
import { RecipeBrowser } from "@/components/store/list-filter";
import { PageHeader } from "@/components/store/page-header";
import { getRecipes } from "@/lib/data/editorial";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const leadOf = <T extends { featured: boolean }>(items: T[]) => items.find((i) => i.featured) ?? items[0];

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/recipes",
    t("آشپزی با عسل", "Honey recipes"),
    t("صبحانه، شیرینی، غذای اصلی و نوشیدنی با عسل، همراه زمان و سختی هرکدام.", "Breakfasts, bakes, roasts and drinks that use honey as an ingredient, with times and difficulty for each."),
  );
}

export default async function RecipesPage() {
  const lang = await pageLang();
  const t = two(lang);
  const recipes = await getRecipes(lang);
  return (
    <>
      <PageHeader title={t("آشپزی با عسل", "What are you cooking?")}>
        <p>{t("هر دستور می‌گوید کدام عسل به آن می‌آید و چرا. بگویید چقدر وقت دارید.", "Each recipe says which honey we’d reach for, and why. Tell us how long you’ve got.")}</p>
      </PageHeader>
      <ByAddress>
        <RecipeBrowser
          leadId={leadOf(recipes)?.id}
          recipes={recipes.map(({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, categoryName, productSlug, words }) => ({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, categoryName, productSlug, words }))}
        />
      </ByAddress>
    </>
  );
}
