import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArticleBrowser } from "@/components/store/list-filter";
import { PageHeader } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { Skeleton } from "@/components/ui/skeleton";
import { getArticles } from "@/lib/data/editorial";
import { longDate } from "@/lib/format";

const leadOf = <T extends { featured: boolean }>(items: T[]) => items.find((i) => i.featured) ?? items[0];

export const metadata: Metadata = {
  title: "Journal",
  description: "Short, plain pieces on bees, tasting honey, keeping it well and cooking with it.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage(props: PageProps<"/journal">) {
  const articles = await getArticles();
  const lead = leadOf(articles);
  return (
    <>
      <PageHeader title="Journal" className="pb-7 md:pt-12 md:pb-9">
        <p>What we&rsquo;ve learned about bees, tasting and keeping honey, written down plainly.</p>
      </PageHeader>
      {lead && (
        <article className="shell pb-9 md:pb-12">
          <div className="on-forest group relative grid overflow-hidden rounded-3xl lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="relative aspect-3/2 overflow-hidden lg:aspect-auto lg:min-h-[30rem]">
              <Photo src={lead.cover.src} alt={lead.cover.alt} loading="eager" quality={85} sizes="(min-width: 1024px) 50rem, 100vw" />
            </div>
            <div className="flex flex-col justify-end p-6 md:p-10">
              <h2 className="text-d3 text-balance lg:text-d2">
                <Link href={`/journal/${lead.slug}`} className="cover-link decoration-1 underline-offset-6 hover:underline">
                  {lead.title}
                </Link>
              </h2>
              <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-pretty max-md:text-base">{lead.excerpt}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                <time dateTime={new Date(lead.publishedAt).toISOString()}>{longDate(lead.publishedAt)}</time>, {lead.readingMinutes} min read
              </p>
            </div>
          </div>
        </article>
      )}
      <Suspense
        fallback={
          <div role="status" aria-label="Loading articles" className="shell grid gap-6 pb-28">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        }
      >
        <Browser searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Browser({ searchParams }: Pick<PageProps<"/journal">, "searchParams">) {
  await searchParams;
  const articles = await getArticles();
  return (
    <ArticleBrowser
      leadId={leadOf(articles)?.id}
      articles={articles.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        cover: a.cover,
        readingMinutes: a.readingMinutes,
        publishedAt: a.publishedAt,
        category: a.category,
        words: "",
      }))}
    />
  );
}
