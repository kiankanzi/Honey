import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleBrowser } from "@/components/store/list-filter";
import { PageHeader } from "@/components/store/page-header";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { getArticles } from "@/lib/data/editorial";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const leadOf = <T extends { featured: boolean }>(items: T[]) => items.find((i) => i.featured) ?? items[0];

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/journal",
    t("یادداشت‌ها", "Journal"),
    t("نوشته‌های کوتاه و ساده دربارهٔ زنبور، چشیدن عسل، نگه‌داری و پختن با آن.", "Short, plain pieces on bees, tasting honey, keeping it well and cooking with it."),
  );
}

export default async function JournalPage(props: PageProps<"/[lang]/journal">) {
  const lang = await pageLang();
  const t = two(lang);
  return (
    <>
      <PageHeader title={t("یادداشت‌ها", "Journal")}>
        <p>{t("هرچه دربارهٔ زنبور، چشیدن و نگه‌داری عسل یاد گرفته‌ایم، ساده و کوتاه.", "What we’ve learned about bees, tasting and keeping honey, written down plainly.")}</p>
      </PageHeader>
      <Suspense fallback={<ArticleSkeleton />}>
        <Browser searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Browser({ searchParams }: Pick<PageProps<"/[lang]/journal">, "searchParams">) {
  await searchParams;
  const articles = await getArticles(await pageLang());
  return (
    <ArticleBrowser
      leadId={leadOf(articles)?.id}
      articles={articles.map(({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, categoryName, words }) => ({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, categoryName, words }))}
    />
  );
}
