import type { Metadata } from "next";
import { Suspense } from "react";
import { Link } from "@/components/store/lang";
import { ArticleBrowser } from "@/components/store/list-filter";
import { PageHeader } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { ArticleMeta } from "@/components/store/story-cards";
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
  const lead = leadOf(await getArticles(lang));
  return (
    <>
      <PageHeader title={t("یادداشت‌ها", "Journal")} className="pb-8 md:pt-14 md:pb-10">
        <p>{t("هرچه دربارهٔ زنبور، چشیدن و نگه‌داری عسل یاد گرفته‌ایم، ساده و کوتاه.", "What we’ve learned about bees, tasting and keeping honey, written down plainly.")}</p>
      </PageHeader>
      {lead && (
        <article className="group relative mx-auto mb-14 max-w-[110rem] md:mb-24 md:ps-[6vw]">
          <div className="relative aspect-[1.15] overflow-hidden bg-wax md:aspect-[2.05] md:rtl:rounded-e-none ltr:rounded-[50%_0_0_18%/22%_0_0_12%] rtl:rounded-[0_50%_18%_0/0_22%_12%_0] md:ltr:rounded-[9rem_0_0_22rem] md:rtl:rounded-[0_9rem_22rem_0]">
            <Photo src={lead.cover.src} alt={lead.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="94vw" className="transition-[scale] duration-[1800ms] ease-settle group-hover:scale-103" />
          </div>
          {/* The words sit on a drop of milk that has run over the edge of the photo. */}
          <div className="relative z-2 -mt-14 w-[88%] rounded-[0_3.5rem_3.5rem_0] bg-background px-5 pt-7 pb-2 md:-mt-52 md:w-[min(44rem,56%)] md:pt-12 md:pe-14 rtl:rounded-[3.5rem_0_0_3.5rem] md:rtl:rounded-[7rem_3rem_0_0] md:ltr:rounded-[3rem_7rem_0_0] md:ms-[max(0rem,calc((100vw-88rem)/2-3vw))] md:ps-10">
            <h2 className="text-d2">
              <Link href={`/journal/${lead.slug}`} className="cover-link decoration-honey decoration-2 underline-offset-[0.22em] group-hover:underline">
                {lead.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-[50ch] text-lg text-pretty text-muted-foreground">{lead.excerpt}</p>
            <ArticleMeta article={lead} className="mt-3" />
          </div>
        </article>
      )}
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
