import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionHead } from "@/components/store/heading";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { Prose } from "@/components/store/prose";
import { ReadingLine } from "@/components/store/reading-line";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { ArticleCard, ArticleMeta } from "@/components/store/story-cards";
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
        <article className="pb-6">
          <header className="shell pt-5 md:pt-8">
            <Crumbs trail={[{ href: "/journal", label: t("یادداشت‌ها", "Journal") }]} current={article.title} />
            <div className="mx-auto max-w-4xl pt-7 pb-8 text-center md:pt-10 md:pb-10">
              <h1 className="rise underlined-center text-d1">{article.title}</h1>
              <ArticleMeta article={article} className="rise mt-4 text-base [--i:1]" />
            </div>
            <div className="panel rise p-2.5 shadow-floating!" style={{ "--i": 2 } as React.CSSProperties}>
              <div className="relative aspect-[1.4] overflow-hidden rounded-md bg-secondary md:aspect-[2.3]">
                <Photo src={article.cover.src} alt={article.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1280px) 80rem, 100vw" />
              </div>
            </div>
          </header>
          <div className="shell section">
            <div className="mx-auto max-w-[42rem]">
              <p className="heading mb-8 border-s-4 border-primary ps-5 text-d3 text-pretty">{article.excerpt}</p>
              <Prose text={article.body} />
            </div>
          </div>
        </article>
      </ReadingLine>
      <section aria-labelledby="more" className="shell section pt-0!">
        <SectionHead id="more" title={t("بعدش این را بخوانید", "Read next")} more={{ href: "/journal", label: t("همهٔ یادداشت‌ها", "Read the journal") }} />
        <ul className="no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {related.map((a) => (
            <li key={a.id} className="w-[82%] shrink-0 snap-center md:w-auto">
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
