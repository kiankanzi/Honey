import { CalendarDays, Utensils } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionHead } from "@/components/store/heading";
import { Jar } from "@/components/store/jar";
import { Link } from "@/components/store/lang";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { ProductCard } from "@/components/store/product-card";
import { OnTheScale, ProductStage } from "@/components/store/product-stage";
import { Prose } from "@/components/store/prose";
import { ReviewForm } from "@/components/store/review-form";
import { insideOf } from "@/components/store/seasonal-offer";
import { ProductSkeleton } from "@/components/store/skeletons";
import { Stars } from "@/components/store/stars";
import { RecipeCard } from "@/components/store/story-cards";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { currentUser } from "@/lib/auth";
import { toCard } from "@/lib/card";
import { getReviewStatus } from "@/lib/data/account";
import { getCatalog, getProduct, getRelated, getReviews, getSettings } from "@/lib/data/catalog";
import { getRecipes } from "@/lib/data/editorial";
import { longDate, money } from "@/lib/format";
import { cutoutFor, harvestOf, roomFor, roomProps } from "@/lib/honey";
import { localPath, two, type Lang } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  return (await getCatalog(await pageLang())).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/shop/[slug]">): Promise<Metadata> {
  const lang = await pageLang();
  const product = await getProduct(lang, (await params).slug);
  if (!product) return { title: two(lang)("این محصول پیدا نشد", "Product not found") };
  return pageMeta(lang, `/shop/${product.slug}`, product.name, product.summary, product.images[0]?.src);
}

export default function ProductPage(props: PageProps<"/[lang]/shop/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Product params={props.params} />
    </Suspense>
  );
}

async function Product({ params }: Pick<PageProps<"/[lang]/shop/[slug]">, "params">) {
  const lang = await pageLang();
  const t = two(lang);
  const product = await getProduct(lang, (await params).slug);
  if (!product) notFound();
  const [catalog, related, reviews, settings, recipes] = await Promise.all([getCatalog(lang), getRelated(lang, product), getReviews(product.id), getSettings(), getRecipes(lang)]);
  const [lead, ...rest] = product.description.split("\n\n");
  const isFood = product.category.slug !== "bee-products";
  const card = toCard(product);

  // The next honey along the colour scale in each direction.
  const scale = catalog.filter((p) => p.pfund != null).sort((a, b) => a.pfund! - b.pfund!);
  const at = scale.findIndex((p) => p.id === product.id);
  const neighbour = (i: number) => (at >= 0 && scale[i] ? toCard(scale[i]) : null);

  const scene = product.images[1];
  const goodWith = product.specs.find((s) => /^good with|همراه خوب/i.test(s.label))?.value.split(/[,،]\s*/) ?? [];
  const cookWith = recipes.filter((r) => r.productSlug === product.slug).slice(0, 3);
  const inside = insideOf(product, catalog);
  const harvest = harvestOf(lang, product.origin);
  const { standard, express, freeOver } = settings;
  const free = freeOver > 0 && t(`برای سفارش بالای ${money(lang, freeOver)} رایگان است`, `free on orders over ${money(lang, freeOver)}`);

  return (
    <>
      <ProductStage
        product={card}
        images={product.images}
        shipping={t(`هزینهٔ ارسال ${money(lang, standard)} است${free ? ` و ${free}` : ""}.`, `Standard shipping is ${money(lang, standard)}${free ? `, and ${free}` : ""}.`)}
        crumbs={
          <Crumbs
            trail={[
              { href: "/shop", label: t("فروشگاه", "Shop") },
              { href: `/shop?category=${product.category.slug}`, label: product.category.name },
            ]}
            current={product.name}
          />
        }
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(lang, product)).replace(/</g, "\\u003c") }} />

      <OnTheScale product={card} lighter={neighbour(at - 1)} darker={neighbour(at + 1)} />

      <section aria-labelledby="about" className="shell section">
        <div className={cn("panel p-2.5", scene && "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}>
          {scene && (
            <figure className="relative aspect-[1.4] overflow-hidden rounded-md bg-secondary lg:order-last lg:aspect-auto lg:min-h-[28rem]">
              <Photo src={scene.src} alt={scene.alt} sizes="(min-width: 1024px) 42rem, 100vw" className="object-[50%_72%]" />
              {harvest && product.pfund != null && (
                <figcaption className="absolute start-3 bottom-3 flex items-center gap-2 rounded-[10px] bg-card px-3.5 py-2 text-[0.9375rem] font-bold shadow-lying">
                  <CalendarDays aria-hidden className="size-4.5 text-brand" strokeWidth={2} />
                  {t(`برداشت ${harvest.label}`, `Harvested in ${harvest.label.replace(/^(Early|Late|Mid) /, (w) => w.toLowerCase())}`)}
                </figcaption>
              )}
            </figure>
          )}
          <div className={cn("px-2.5 pt-5 pb-3 lg:self-center lg:px-9 lg:py-10", !scene && "max-w-4xl")}>
            <h2 id="about" className="text-d4 leading-[1.7]! text-pretty md:text-d3 md:leading-[1.6]! ltr:leading-[1.4]!">
              {lead}
            </h2>
            {rest.length > 0 && <Prose text={rest.join("\n\n")} className="mt-4 text-muted-foreground" />}
            {product.origin && (
              <div className="mt-6">
                <h3 className="font-bold">{t("از کجا می‌آید", "Where it comes from")}</h3>
                <p className="mt-1 max-w-[52ch] text-muted-foreground">{product.origin}</p>
              </div>
            )}
            {product.isSample && (
              <p className="mt-6 max-w-[56ch] text-sm text-muted-foreground">
                {t(
                  "این محصول نمونه است. خاستگاه، عدد رنگ و توصیف مزه برای نمایش نوشته شده و با محصول واقعی سنجیده نشده است.",
                  "Sample listing. Origin, colour reading and tasting notes are illustrative and haven’t been checked against a real batch.",
                )}
              </p>
            )}
          </div>
        </div>
      </section>

      {inside.length > 0 && (
        <section aria-labelledby="inside" className="shell section pt-0!">
          <SectionHead id="inside" title={t("توی جعبه چیست؟", "What’s inside")} center>
            {product.contents.length > inside.length && (
              <p>
                {t(
                  `و ${product.contents.slice(inside.length).join(" و ")}.`,
                  `And ${product.contents.slice(inside.length).map((c) => c.charAt(0).toLowerCase() + c.slice(1)).join(", ")}.`,
                )}
              </p>
            )}
          </SectionHead>
          <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] md:gap-4">
            {inside.map((p, i) => (
              <li key={p.id} data-reveal style={{ "--i": i } as React.CSSProperties} className="grid">
                <Link href={`/shop/${p.slug}`} className="panel panel-press p-2.5">
                  <span {...roomProps(roomFor(p))} className="room flex aspect-[1.1] items-end justify-center rounded-md pb-[9%]">
                    <Jar src={cutoutFor(p.slug) ?? p.images[0].src} sizes="10rem" className="w-[56%]" />
                  </span>
                  <span className="mt-3 block px-1.5 font-bold">{p.short}</span>
                  {p.tasting && <span className="mt-0.5 block px-1.5 pb-1 text-sm leading-relaxed text-muted-foreground">{p.tasting}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(goodWith.length > 0 || cookWith.length > 0) && inside.length === 0 && (
        <section aria-labelledby="good-with" className="shell section pt-0!">
          <SectionHead id="good-with" title={goodWith.length ? t("با چه بخوریم", "Good with") : t("با این می‌پزیم", "Recipes that use it")} more={product.pfund != null ? { href: "/find", label: t("برای چیز دیگری می‌خواهید؟", "Match a honey to something else") } : undefined} />
          {goodWith.length > 0 && (
            <ul className="flex flex-wrap gap-2.5">
              {goodWith.map((g, i) => (
                <li key={g} data-reveal style={{ "--i": i } as React.CSSProperties} className="panel flex items-center gap-3 rounded-xl! px-4 py-3 text-lg font-bold">
                  <Utensils aria-hidden className="size-4.5 text-brand" strokeWidth={2} />
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </li>
              ))}
            </ul>
          )}
          {cookWith.length > 0 && (
            <ul className={cn("no-scrollbar -mx-4 mt-1 -mb-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3 md:mx-0 md:grid md:snap-none md:gap-4 md:overflow-visible md:px-0", cookWith.length > 2 ? "md:grid-cols-3" : cookWith.length === 2 && "md:grid-cols-2")}>
              {cookWith.map((r) => (
                <li key={r.id} className={cn("shrink-0 snap-center md:w-auto", cookWith.length > 1 ? "w-[82%]" : "w-full")}>
                  <RecipeCard recipe={r} lead={cookWith.length === 1} sizes="(min-width: 768px) 40rem, 90vw" />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="shell section grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-12 pt-0! lg:grid-cols-2">
        <section aria-labelledby="details">
          <h2 id="details" className="underlined text-d2">
            {t("خوب است بدانید", "Good to know")}
          </h2>
          <Accordion type="multiple" defaultValue={["details"]} className="mt-6">
            <AccordionItem value="details">
              <AccordionTrigger>{t("مشخصات", "Details")}</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 gap-y-2.5">
                  {product.tasting && (
                    <>
                      <dt className="font-semibold text-foreground">{t("مزه", "Tastes of")}</dt>
                      <dd>{product.tasting}</dd>
                    </>
                  )}
                  {product.specs.map((s) => (
                    <div key={s.label} className="contents">
                      <dt className="font-semibold text-foreground">{s.label}</dt>
                      <dd>{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
            {product.contents.length > 0 && (
              <AccordionItem value="contents">
                <AccordionTrigger>{t("توی بسته", "In the box")}</AccordionTrigger>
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
              <AccordionTrigger>{t("نگه‌داری", "Storage")}</AccordionTrigger>
              <AccordionContent>
                <p>{product.storage}</p>
                {isFood && <p className="mt-3">{t("عسل برای نوزاد زیر یک سال مناسب نیست.", "Honey is not suitable for babies under 12 months.")}</p>}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>{t("ارسال و بازگشت", "Shipping and returns")}</AccordionTrigger>
              <AccordionContent>
                <p>
                  {t(
                    `ارسال عادی ${money(lang, standard)}${free ? ` است و ${free}` : " است"}. ارسال سریع ${money(lang, express)} است. `,
                    `Standard shipping is ${money(lang, standard)}${free ? `, and ${free}` : ""}. Express is ${money(lang, express)}. `,
                  )}
                  <Link href="/shipping-returns">{t("همهٔ شرایط ارسال", "Read the full policy")}</Link>
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section id={`reviews-${product.slug}`} aria-labelledby="reviews-title" className="scroll-mt-28">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="reviews-title" className="underlined text-d2">
              {t("نظرها", "Reviews")}
            </h2>
            {product.rating && <Stars lang={lang} average={product.rating.average} count={product.rating.count} />}
          </div>
          {reviews.length > 0 && (
            <ul className="mt-6 grid gap-2.5">
              {reviews.map((r) => (
                <li key={r.id} className="panel p-5">
                  <Stars lang={lang} average={r.rating} />
                  <h3 className="mt-2 font-bold">
                    <bdi>{r.title}</bdi>
                  </h3>
                  <p className="mt-1 max-w-[60ch] text-pretty" dir="auto">
                    {r.body}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    <bdi>{r.author}</bdi>
                    {t("، ", ", ")}
                    {longDate(lang, r.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className={cn("panel p-5", reviews.length ? "mt-2.5" : "mt-6")}>
            {reviews.length === 0 && <p className="text-lg font-bold">{t("هنوز کسی نظری ننوشته است.", "No reviews yet.")}</p>}
            <p className="text-muted-foreground">{t("فقط کسی که این محصول را خریده می‌تواند نظر بنویسد.", "Only people who have bought this product can review it.")}</p>
            <Suspense fallback={null}>
              <WriteReview lang={lang} productId={product.id} slug={product.slug} />
            </Suspense>
          </div>
        </section>
      </div>

      <section className="shell section pt-0!" aria-labelledby="related">
        <SectionHead id="related" title={t("کنار این‌ها هم بنشینید", "You might also like")} />
        <ul className="no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3 md:mx-0 md:grid md:snap-none md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0">
          {related.map((p) => (
            <li key={p.id} className="grid w-[64%] shrink-0 snap-center md:w-auto">
              <ProductCard product={toCard(p)} sizes="(min-width: 768px) 20rem, 64vw" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

async function WriteReview({ lang, productId, slug }: { lang: Lang; productId: string; slug: string }) {
  const t = two(lang);
  const user = await currentUser();
  const status = user ? await getReviewStatus(user.id, productId) : "signed-out";
  if (status === "can-review") return <ReviewForm productId={productId} />;
  const text = {
    "signed-out": (
      <>
        {t("خریده‌ایدش؟ ", "Bought this one? ")}
        <Link href={`/sign-in?next=${localPath(lang, `/shop/${slug}`)}`} className="textlink text-foreground">
          {t("وارد شوید", "Sign in")}
        </Link>
        {t(" و نظرتان را بنویسید.", " to leave a review.")}
      </>
    ),
    pending: t("ممنون. نظرتان رسید و بعد از بررسی همین‌جا نشان داده می‌شود.", "Thank you. Your review is waiting to be checked and will appear here once it is."),
    reviewed: t("برای این محصول نظر نوشته‌اید.", "You’ve reviewed this product."),
    "not-bought": null,
  }[status];
  return text ? <p className="mt-2 text-muted-foreground">{text}</p> : null;
}

function jsonLd(lang: Lang, p: ProductView) {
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
      // schema.org has no code for toman, so the price is given in rial.
      price: v.price * 10,
      priceCurrency: "IRR",
      availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`,
      url: `${site.url}${localPath(lang, `/shop/${p.slug}`)}`,
    })),
    ...(p.rating && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.average.toFixed(1), reviewCount: p.rating.count },
    }),
  };
}
