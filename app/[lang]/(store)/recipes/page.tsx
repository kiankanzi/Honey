import type { Metadata } from "next";
import { Suspense } from "react";
import { RecipeBrowser } from "@/components/store/list-filter";
import { SceneHeader } from "@/components/store/page-header";
import { ShopSkeleton } from "@/components/store/skeletons";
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

export default async function RecipesPage(props: PageProps<"/[lang]/recipes">) {
  const t = two(await pageLang());
  return (
    <>
      <SceneHeader
        title={t("آشپزی با عسل", "What are you cooking?")}
        image="/images/fa/kitchen-wide.webp"
        tall="/images/fa/kitchen-tall.webp"
        alt={t("گردوی عسلی در تابهٔ مسی، کاسه‌ای عسل، زعفران، هل و لیمو روی پارچهٔ کتان", "Honeyed walnuts in a copper pan, a bowl of honey, saffron, cardamom and lemon on a linen cloth")}
        turns
        shape="lean"
        position="object-bottom md:object-[0%_0%]"
        className="max-md:min-h-[152vw]"
      >
        <p className="max-w-[34ch] md:max-w-[26ch]">{t("هر دستور می‌گوید کدام عسل به آن می‌آید و چرا. بگویید چقدر وقت دارید.", "Each recipe says which honey we’d reach for, and why. Tell us how long you’ve got.")}</p>
      </SceneHeader>
      <Suspense fallback={<ShopSkeleton />}>
        <Browser searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Browser({ searchParams }: Pick<PageProps<"/[lang]/recipes">, "searchParams">) {
  await searchParams;
  const recipes = await getRecipes(await pageLang());
  return (
    <RecipeBrowser
      leadId={leadOf(recipes)?.id}
      recipes={recipes.map(({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, categoryName, productSlug, words }) => ({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, categoryName, productSlug, words }))}
    />
  );
}
