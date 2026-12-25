import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Edge } from "@/components/store/edge";
import { JournalList } from "@/components/store/journal-list";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { Prose } from "@/components/store/prose";
import { ReadingLine } from "@/components/store/reading-line";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { ArticleMeta } from "@/components/store/story-cards";
import { getArticles } from "@/lib/data/editorial";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  return (await getArticles(await pageLang())).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/journal/[slug]">): Promise<Metadata> {
  const lang = await pageLang();
  const { slug } = await params;
  const article = (await getArticles(lang)).find((a) => a.slug === slug);
  if (!article) return { title: two(lang)("این یادداشت پیدا نشد", "Article not found") };
  const meta = pageMeta(lang, `/journal/${article.slug}`, article.title, article.excerpt, article.cover.src);
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: new Date(article.publishedAt).toISOString() } };
}

export default function ArticlePage(props: PageProps<"/[lang]/journal/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={props.params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/[lang]/journal/[slug]">, "params">) {
  const lang = await pageLang();
  const t = two(lang);
  const { slug } = await params;
  const articles = await getArticles(lang);
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  // Starts from the one after this, so neighbouring pages suggest different things.
  const at = articles.indexOf(article);
  const others = [...articles.slice(at + 1), ...articles.slice(0, at)];
  const related = [...others.filter((a) => a.category === article.category), ...others.filter((a) => a.category !== article.category)].slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: [new URL(article.cover.src, site.url).href],
    datePublished: new Date(article.publishedAt).toISOString(),
    author: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingLine>
        <article className="pb-20 md:pb-28">
          <header className="shell pt-3 md:pt-5">
            <Crumbs trail={[{ href: "/journal", label: t("یادداشت‌ها", "Journal") }]} current={article.title} />
            <div className="mx-auto max-w-5xl pt-10 pb-10 text-center md:pt-20 md:pb-14">
              <h1 className="rise text-d1">{article.title}</h1>
              <ArticleMeta article={article} className="rise mt-5 text-base [--i:1]" />
            </div>
          </header>
          {/* The cover is a window between two curves, not a box. */}
          <div className="relative h-[max(24rem,54vw)] max-h-[52rem] overflow-hidden bg-wax">
            <div className="absolute inset-0">
              <Photo src={article.cover.src} alt={article.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-aspect-ratio: 2/1) 100vw, 60rem" className="drift [--drift:4%]" />
            </div>
            <Edge at="ceiling" shape="dome" className="text-background" />
            <Edge shape="swell" className="text-background" />
          </div>
          <div className="shell mt-10 md:mt-16">
            <div className="mx-auto max-w-[42rem]">
              <p className="mb-10 heading text-d3 text-pretty">{article.excerpt}</p>
              <Prose text={article.body} />
            </div>
          </div>
        </article>
      </ReadingLine>
      <section aria-labelledby="more" className="relative bg-wax pt-6 pb-24 md:pt-10 md:pb-40">
        <Edge at="top" shape="lean" className="text-wax" />
        <div className="shell">
          <h2 id="more" className="mb-3 text-d4 text-muted-foreground">
            {t("بعدش این را بخوانید", "Read next")}
          </h2>
          <JournalList articles={related} />
        </div>
      </section>
    </>
  );
}
