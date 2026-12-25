import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Jar } from "@/components/store/jar";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { ProductCard } from "@/components/store/product-card";
import { ProductStage } from "@/components/store/product-stage";
import { Prose } from "@/components/store/prose";
import { ReviewForm } from "@/components/store/review-form";
import { insideOf } from "@/components/store/seasonal-offer";
import { Stars } from "@/components/store/stars";
import { RecipeCard } from "@/components/store/story-cards";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { currentUser } from "@/lib/auth";
import { specOf, toCard } from "@/lib/card";
import { getCatalog, getProduct, getRelated, getReviews, getSettings } from "@/lib/data/catalog";
import { getReviewStatus } from "@/lib/data/account";
import { getRecipes } from "@/lib/data/editorial";
import { longDate, money } from "@/lib/format";
import { cutoutFor, harvestOf, months, shortName } from "@/lib/honey";
import { site } from "@/lib/site";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";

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
    <div role="status" aria-label="Loading product" data-own-bar className="shell grid min-h-[80svh] gap-10 py-10 lg:grid-cols-3 lg:items-center lg:gap-16">
      <div className="grid gap-5">
        <Skeleton className="h-14 w-3/4 rounded-md" />
        <Skeleton className="h-20 w-full rounded-md" />
      </div>
      <Skeleton className="jar-shape mx-auto aspect-[0.87] w-60 lg:w-80" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}

async function Product({ params }: Pick<PageProps<"/shop/[slug]">, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [catalog, related, reviews, settings, recipes] = await Promise.all([
    getCatalog(),
    getRelated(product),
    getReviews(product.id),
    getSettings(),
    getRecipes(),
  ]);
  const [lead, ...rest] = product.description.split("\n\n");
  const isFood = product.category.slug !== "bee-products";
  const card = toCard(product);

  // The next honey along the colour scale in each direction.
  const scale = catalog.filter((p) => p.pfund != null).sort((a, b) => a.pfund! - b.pfund!);
  const at = scale.findIndex((p) => p.id === product.id);
  const neighbour = (i: number) => (at >= 0 && scale[i] ? toCard(scale[i]) : null);

  const scene = product.images[1];
  const goodWith = specOf(product, "Good with")?.split(/,\s*/) ?? [];
  const cookWith = recipes.filter((r) => r.productSlug === product.slug).slice(0, 3);
  const inside = insideOf(product, catalog);
  const harvest = harvestOf(product.origin);

  return (
    <>
      <ProductStage
        product={card}
        images={product.images}
        neighbours={{ lighter: neighbour(at - 1), darker: neighbour(at + 1) }}
        shipping={
          settings.freeOverCents > 0
            ? `Standard shipping is ${money(settings.standardCents)}, and free on orders over ${money(settings.freeOverCents)}.`
            : `Standard shipping is ${money(settings.standardCents)}.`
        }
        crumbs={
          <Crumbs
            trail={[
              { href: "/shop", label: "Shop" },
              { href: `/shop?category=${product.category.slug}`, label: product.category.name },
            ]}
            current={product.name}
          />
        }
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(product)).replace(/</g, "\\u003c") }}
      />

      <section aria-labelledby="about" className="shell section">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:items-center xl:gap-x-24">
          {scene && (
            <figure className="lg:col-span-7">
              <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-ivory lg:aspect-[1.12]">
                <Photo src={scene.src} alt={scene.alt} sizes="(min-width: 1024px) 50rem, 100vw" />
                {harvest && product.pfund != null && months.some((m) => harvest.label.endsWith(m)) && (
                  <figcaption className="absolute start-4 bottom-4 rounded-full bg-cream px-4 py-2 text-[0.9375rem]">Harvested in {harvest.label.replace(/^(Early|Late|Mid) /, (w) => w.toLowerCase())}</figcaption>
                )}
              </div>
            </figure>
          )}
          <div className={scene ? "lg:col-span-5" : "lg:col-span-8"}>
            <h2 id="about" className="text-d3 text-balance lg:text-[2.375rem] lg:leading-[1.16]">
              {lead}
            </h2>
            {rest.length > 0 && <Prose text={rest.join("\n\n")} className="mt-5 text-base!" />}
            {product.origin && (
              <>
                <h3 className="mt-7 text-d4">Where it comes from</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{product.origin}</p>
              </>
            )}
            {product.isSample && (
              <p className="mt-7 border-t pt-4 text-sm text-muted-foreground">
                Sample listing. Origin, colour reading and tasting notes are illustrative and haven&rsquo;t been checked
                against a real batch.
              </p>
            )}
          </div>
        </div>
      </section>

      {inside.length > 0 && (
        <section aria-labelledby="inside" className="on-forest">
          <div className="shell section">
            <h2 id="inside" className="text-d2">
              What&rsquo;s inside
            </h2>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-8 md:mt-12 md:gap-x-8">
              {inside.map((p) => (
                <li key={p.id} className="w-[28%] max-w-52 min-w-24 text-center">
                  <Link href={`/shop/${p.slug}`} className="group block">
                    <Jar src={cutoutFor(p.slug) ?? p.images[0].src} sizes="13rem" className="transition-transform duration-500 ease-settle group-hover:-translate-y-2" />
                    <span className="mt-5 block font-heading text-d4 decoration-1 underline-offset-4 group-hover:underline">{shortName(p.name)}</span>
                    {p.tasting && <span className="mt-1 block text-[0.9375rem] leading-snug text-muted-foreground max-sm:hidden">{p.tasting}</span>}
                  </Link>
                </li>
              ))}
            </ul>
            {product.contents.length > inside.length && (
              <p className="mt-8 text-center text-muted-foreground">
                And {product.contents.slice(inside.length).map((c) => c.charAt(0).toLowerCase() + c.slice(1)).join(", ")}.
              </p>
            )}
          </div>
        </section>
      )}

      {(goodWith.length > 0 || cookWith.length > 0) && inside.length === 0 && (
        <section aria-labelledby="good-with" className="bg-ivory">
          <div className="shell section grid gap-x-16 gap-y-10 lg:grid-cols-12">
            {goodWith.length > 0 && (
              <div className={cookWith.length ? "lg:col-span-5" : "lg:col-span-12"}>
                <h2 id="good-with" className="font-sans text-base font-medium text-muted-foreground">
                  Good with
                </h2>
                <ul className={cn("mt-2 font-heading text-d2", !cookWith.length && "lg:flex lg:flex-wrap lg:gap-x-10")}>
                  {goodWith.map((g, i) => (
                    <li key={g} className="leading-[1.2] text-forest">
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                      {i < goodWith.length - 1 && <span className="sr-only">,</span>}
                    </li>
                  ))}
                </ul>
                {product.pfund != null && (
                  <Link href="/find" className="textlink mt-6 inline-block py-1">
                    Match a honey to something else
                  </Link>
                )}
              </div>
            )}
            {cookWith.length > 0 && (
              <div className={goodWith.length ? "lg:col-span-7" : "lg:col-span-12"}>
                <h2 id={goodWith.length ? undefined : "good-with"} className="font-sans text-base font-medium text-muted-foreground">
                  Recipes that use it
                </h2>
                <ul className={cn("mt-4 grid gap-x-5 gap-y-8", cookWith.length > 1 ? "grid-cols-2" : "sm:max-w-lg", cookWith.length > 2 && "lg:grid-cols-3")}>
                  {cookWith.map((r) => (
                    <li key={r.id}>
                      <RecipeCard recipe={r} ratio={cookWith.length === 1 ? "aspect-4/3" : "aspect-4/5"} sizes="(min-width: 1024px) 24rem, 50vw" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="shell section grid gap-x-16 gap-y-14 lg:grid-cols-12 xl:gap-x-24">
        <section aria-labelledby="details" className="lg:col-span-6">
          <h2 id="details" className="text-d3">
            Good to know
          </h2>
          <Accordion type="multiple" defaultValue={["details"]} className="mt-4 border-t">
            <AccordionItem value="details">
              <AccordionTrigger>Details</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-2.5">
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
            {product.contents.length > 0 && (
              <AccordionItem value="contents">
                <AccordionTrigger>In the box</AccordionTrigger>
                <AccordionContent>
                  <ul className="grid gap-1.5">
                    {product.contents.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            )}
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
        </section>

        <section id={`reviews-${product.slug}`} aria-labelledby="reviews-title" className="scroll-mt-28 lg:col-span-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="reviews-title" className="text-d3">
              Reviews
            </h2>
            {product.rating && <Stars average={product.rating.average} count={product.rating.count} />}
          </div>
          <p className="mt-2 text-muted-foreground">Only people who have bought this product can review it.</p>
          {reviews.length ? (
            <ul className="mt-5 divide-y border-y">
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
            <p className="mt-5 rounded-xl bg-ivory px-5 py-6 text-lg">No reviews yet.</p>
          )}
          <Suspense fallback={null}>
            <WriteReview productId={product.id} slug={product.slug} />
          </Suspense>
        </section>
      </div>

      <section className="shell pb-20 md:pb-28" aria-labelledby="related">
        <h2 id="related" className="mb-7 text-d3">
          You might also like
        </h2>
        <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-4">
          {related.map((p) => (
            <li key={p.id} className="grid w-[62vw] max-w-72 shrink-0 snap-start md:w-auto md:max-w-none">
              <ProductCard product={toCard(p)} sizes="(min-width: 1024px) 20rem, (min-width: 768px) 45vw, 62vw" />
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
