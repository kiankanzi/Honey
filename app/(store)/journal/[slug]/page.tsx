import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { Prose } from "@/components/store/prose";
import { ReadingLine } from "@/components/store/reading-line";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { ArticleRow } from "@/components/store/story-cards";
import { getArticles } from "@/lib/data/editorial";
import { longDate } from "@/lib/format";
import { site } from "@/lib/site";

const find = async (slug: string) => (await getArticles()).find((a) => a.slug === slug);

export async function generateStaticParams() {
  return (await getArticles()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const article = await find((await params).slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/journal/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: new Date(article.publishedAt).toISOString(),
      images: [{ url: article.cover.src, alt: article.cover.alt }],
    },
  };
}

export default function ArticlePage(props: PageProps<"/journal/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={props.params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/journal/[slug]">, "params">) {
  const { slug } = await params;
  const articles = await getArticles();
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  // Starts from the one after this, so neighbouring pages suggest different things.
  const at = articles.indexOf(article);
  const others = [...articles.slice(at + 1), ...articles.slice(0, at)];
  const related = [
    ...others.filter((a) => a.category === article.category),
    ...others.filter((a) => a.category !== article.category),
  ].slice(0, 3);
  const published = new Date(article.publishedAt).toISOString();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: [new URL(article.cover.src, site.url).href],
    datePublished: published,
    author: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingLine>
      <article className="pt-5 pb-16 md:pt-7 md:pb-24">
        <header className="shell">
          <Crumbs trail={[{ href: "/journal", label: "Journal" }]} current={article.title} />
          <div className="mt-8 grid gap-x-16 gap-y-5 md:mt-14 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-end">
            <h1 className="max-w-[20ch] text-d2 lg:text-d1">{article.title}</h1>
            <p className="text-muted-foreground lg:pb-3 lg:text-end">
              <time dateTime={published}>{longDate(article.publishedAt)}</time>
              <span className="block">{article.readingMinutes} min read</span>
            </p>
          </div>
        </header>
        <div className="shell mt-8 md:mt-12">
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-ivory md:aspect-2/1">
            <Photo src={article.cover.src} alt={article.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1440px) 82rem, 100vw" />
          </div>
        </div>
        <div className="shell mt-10 md:mt-16">
          <div className="mx-auto max-w-[42rem]">
            <p className="mb-8 font-heading text-d3 text-pretty">{article.excerpt}</p>
            <Prose text={article.body} />
          </div>
        </div>
      </article>
      </ReadingLine>
      <section aria-labelledby="more" className="shell pb-20 md:pb-28">
        <h2 id="more" className="mb-4 text-d3">
          Read next
        </h2>
        <div className="grid gap-x-12 max-lg:divide-y max-lg:border-y lg:grid-cols-3 lg:border-t">
          {related.map((a) => (
            <ArticleRow key={a.id} article={a} compact />
          ))}
        </div>
      </section>
    </>
  );
}
