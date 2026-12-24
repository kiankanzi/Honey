import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ColourLine } from "@/components/store/colour-line";
import { Gallery } from "@/components/store/gallery";
import { Crumbs } from "@/components/store/page-header";
import { ProductCard } from "@/components/store/product-card";
import { Prose } from "@/components/store/prose";
import { Purchase } from "@/components/store/purchase";
import { ReviewForm } from "@/components/store/review-form";
import { Stars } from "@/components/store/stars";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { currentUser } from "@/lib/auth";
import { toCard } from "@/lib/card";
import { getCatalog, getProduct, getRelated, getReviews, getSettings } from "@/lib/data/catalog";
import { getReviewStatus } from "@/lib/data/account";
import { longDate, money } from "@/lib/format";
import { site } from "@/lib/site";
import type { ProductView } from "@/lib/types";

export async function generateStaticParams() {
  return (await getCatalog()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: { title: product.name, description: product.summary, images: product.images.slice(0, 1).map((i) => ({ url: i.src, alt: i.alt })) },
  };
}

export default function ProductPage(props: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Product params={props.params} />
    </Suspense>
  );
}

function Loading() {
  return (
    <div role="status" aria-label="Loading product" className="shell grid gap-10 py-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
      <Skeleton className="aspect-4/5 w-full rounded-sm" />
      <div className="grid content-start gap-5">
        <Skeleton className="h-12 w-3/4 rounded-sm" />
        <Skeleton className="h-6 w-full rounded-sm" />
        <Skeleton className="mt-6 h-40 w-full rounded-sm" />
      </div>
    </div>
  );
}

async function Product({ params }: Pick<PageProps<"/shop/[slug]">, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [related, reviews, settings] = await Promise.all([getRelated(product), getReviews(product.id), getSettings()]);
  const [lead, ...rest] = product.description.split("\n\n");
  const isFood = product.category.slug !== "bee-products";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(product)).replace(/</g, "\\u003c") }}
      />
      <div className="shell pt-5 pb-4 md:pt-7">
        <Crumbs
          trail={[
            { href: "/shop", label: "Shop" },
            { href: `/shop?category=${product.category.slug}`, label: product.category.name },
          ]}
          current={product.name}
        />
      </div>

      <div className="shell grid gap-x-16 gap-y-8 pb-16 md:pb-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Gallery images={product.images} name={product.name} />
        <div className="lg:sticky lg:top-26 lg:self-start">
          <h1 className="text-d2">{product.name}</h1>
          <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">{product.summary}</p>
          {product.rating && (
            <a href={`#reviews-${product.slug}`} className="mt-3 inline-block">
              <Stars average={product.rating.average} count={product.rating.count} />
            </a>
          )}
          {product.pfund != null && <ColourLine mm={product.pfund} className="mt-7" />}
          <div className="mt-8">
            <Purchase product={toCard(product)} />
          </div>

          <h2 className="sr-only">Details, storage and shipping</h2>
          <Accordion type="multiple" className="mt-8 border-t">
            {product.contents.length > 0 && (
              <AccordionItem value="contents">
                <AccordionTrigger>What&rsquo;s inside</AccordionTrigger>
                <AccordionContent>
                  <ul className="grid gap-1.5">
                    {product.contents.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            )}
            <AccordionItem value="details">
              <AccordionTrigger>Details</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-2">
                  {product.tasting && (
                    <>
                      <dt className="text-foreground">Tastes of</dt>
                      <dd>{product.tasting}</dd>
                    </>
                  )}
                  {product.specs.map((s) => (
                    <div key={s.label} className="contents">
                      <dt className="text-foreground">{s.label}</dt>
                      <dd>{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="storage">
              <AccordionTrigger>Storage</AccordionTrigger>
              <AccordionContent>
                <p>{product.storage}</p>
                {isFood && <p className="mt-3">Honey is not suitable for babies under 12 months.</p>}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>Shipping and returns</AccordionTrigger>
              <AccordionContent>
                <p>
                  Standard shipping is {money(settings.standardCents)}
                  {settings.freeOverCents > 0 && `, and free on orders over ${money(settings.freeOverCents)}`}. Express is{" "}
                  {money(settings.expressCents)}. <Link href="/shipping-returns">Read the full policy</Link>.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <section className="bg-ivory" aria-labelledby="about">
        <div className="shell grid gap-x-16 gap-y-10 py-14 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="about" className="sr-only">
              About this product
            </h2>
            <p className="max-w-[24ch] font-heading text-d3 text-balance md:max-w-[34ch] md:text-[2.375rem] md:leading-[1.16]">{lead}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            {rest.length > 0 && <Prose text={rest.join("\n\n")} className="text-base!" />}
            {product.origin && (
              <>
                <h3 className="mt-8 text-d4">Where it comes from</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{product.origin}</p>
              </>
            )}
            {product.isSample && (
              <p className="mt-8 border-t border-charcoal/15 pt-4 text-sm text-muted-foreground">
                Sample listing. Origin, colour reading and tasting notes are illustrative and haven&rsquo;t been checked
                against a real batch.
              </p>
            )}
          </div>
        </div>
      </section>

      <section id={`reviews-${product.slug}`} className="shell grid gap-x-16 gap-y-8 py-14 md:py-24 lg:grid-cols-12" aria-labelledby="reviews-title">
        <div className="lg:col-span-4">
          <h2 id="reviews-title" className="text-d3">
            Reviews
          </h2>
          {product.rating && <Stars average={product.rating.average} count={product.rating.count} className="mt-3" />}
          <p className="mt-3 max-w-[34ch] text-muted-foreground">Only people who have bought this product can review it.</p>
        </div>
        <div className="lg:col-span-8">
          {reviews.length ? (
            <ul className="divide-y border-y">
              {reviews.map((r) => (
                <li key={r.id} className="py-6">
                  <Stars average={r.rating} />
                  <h3 className="mt-2 text-d4">{r.title}</h3>
                  <p className="mt-1.5 max-w-[64ch] leading-relaxed">{r.body}</p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {r.author}, {longDate(r.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t pt-6 text-lg">No reviews yet.</p>
          )}
          <Suspense fallback={null}>
            <WriteReview productId={product.id} slug={product.slug} />
          </Suspense>
        </div>
      </section>

      <section className="shell pb-20 md:pb-28" aria-labelledby="related">
        <h2 id="related" className="mb-8 text-d3">
          You might also like
        </h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {related.map((p) => (
            <li key={p.id} className="grid">
              <ProductCard product={toCard(p)} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

async function WriteReview({ productId, slug }: { productId: string; slug: string }) {
  const user = await currentUser();
  const status = user ? await getReviewStatus(user.id, productId) : "signed-out";
  if (status === "can-review") return <ReviewForm productId={productId} />;
  const text = {
    "signed-out": (
      <>
        Bought this one?{" "}
        <Link href={`/sign-in?next=/shop/${slug}`} className="textlink text-foreground">
          Sign in
        </Link>{" "}
        to leave a review.
      </>
    ),
    pending: "Thank you. Your review is waiting to be checked and will appear here once it is.",
    reviewed: "You’ve reviewed this product.",
    "not-bought": null,
  }[status];
  return text ? <p className="mt-6 text-muted-foreground">{text}</p> : null;
}

function jsonLd(p: ProductView) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.summary,
    category: p.category.name,
    brand: { "@type": "Brand", name: site.name },
    image: p.images.map((i) => new URL(i.src, site.url).href),
    offers: p.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      name: v.label,
      price: (v.priceCents / 100).toFixed(2),
      priceCurrency: "USD",
      availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`,
      url: `${site.url}/shop/${p.slug}`,
    })),
    ...(p.rating && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.average.toFixed(1), reviewCount: p.rating.count },
    }),
  };
}
