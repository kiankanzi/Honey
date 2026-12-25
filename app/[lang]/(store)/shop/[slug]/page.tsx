import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Edge } from "@/components/store/edge";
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
import { cutoutFor, harvestOf } from "@/lib/honey";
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

      <OnTheScale product={card} lighter={neighbour(at - 1)} darker={neighbour(at + 1)} className="pt-6 md:pt-8" />

      <section aria-labelledby="about" className="relative pt-16 pb-[clamp(4.5rem,2.75rem+6vw,9rem)] md:pt-[clamp(5rem,8vw,9rem)]">
        <div className={cn("shell", scene && "lg:grid lg:min-h-[min(44rem,50vw)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center")}>
          <div className={cn("relative z-2", scene ? "lg:pe-14" : "max-w-4xl")} data-reveal>
            <h2 id="about" className="text-d3 leading-[1.55]! text-pretty lg:text-[2rem] ltr:leading-[1.3]!">
              {lead}
            </h2>
            {rest.length > 0 && <Prose text={rest.join("\n\n")} className="mt-5 text-muted-foreground" />}
            {product.origin && (
              <div className="mt-8">
                <h3 className="text-d4">{t("از کجا می‌آید", "Where it comes from")}</h3>
                <p className="mt-1.5 max-w-[52ch] text-muted-foreground">{product.origin}</p>
              </div>
            )}
            {product.isSample && (
              <p className="mt-7 max-w-[56ch] text-sm text-muted-foreground">
                {t(
                  "این محصول نمونه است. خاستگاه، عدد رنگ و توصیف مزه برای نمایش نوشته شده و با محصول واقعی سنجیده نشده است.",
                  "Sample listing. Origin, colour reading and tasting notes are illustrative and haven’t been checked against a real batch.",
                )}
              </p>
            )}
          </div>
        </div>
        {scene && (
          // The photo comes in from the edge of the page, round where it meets the words.
          <figure className="relative mt-12 aspect-[1.15] w-[94%] ms-auto lg:absolute lg:inset-y-[clamp(3rem,6vw,7rem)] lg:end-0 lg:mt-0 lg:aspect-auto lg:w-[52vw]">
            <div data-reveal="fill" className="absolute inset-0 overflow-hidden rounded-s-[42vw] bg-wax lg:rounded-s-[26vw]">
              <div className="absolute inset-0">
                <Photo src={scene.src} alt={scene.alt} sizes="(min-width: 1024px) 52vw, 94vw" className="drift object-[50%_72%] [--drift:4%]" />
              </div>
            </div>
            {harvest && product.pfund != null && (
              <figcaption className="absolute start-[7%] bottom-[9%] rounded-full bg-milk px-5 py-2.5 shadow-[0_16px_30px_-18px_rgb(51_32_15/0.6)] lg:start-[3%] lg:bottom-[12%]">
                {t(`برداشت ${harvest.label}`, `Harvested in ${harvest.label.replace(/^(Early|Late|Mid) /, (w) => w.toLowerCase())}`)}
              </figcaption>
            )}
          </figure>
        )}
      </section>

      {inside.length > 0 && (
        <section aria-labelledby="inside" className="on-glaze relative pt-[clamp(6rem,12vw,11rem)] pb-[clamp(6rem,12vw,11rem)] [&+*]:pt-0">
          <Edge at="ceiling" shape="bowl" className="text-cream" />
          <div className="shell">
            <h2 id="inside" className="text-center text-d2">
              {t("توی جعبه چیست؟", "What’s inside")}
            </h2>
            <ul className="mt-10 flex flex-wrap items-end justify-center gap-x-[3%] gap-y-10 md:mt-16">
              {inside.map((p, i) => (
                <li key={p.id} data-reveal style={{ "--i": i } as React.CSSProperties} className="w-[29%] max-w-56 min-w-24 text-center md:w-[17%]">
                  <Link href={`/shop/${p.slug}`} className="group block">
                    <Jar src={cutoutFor(p.slug) ?? p.images[0].src} sizes="14rem" className="transition-transform duration-700 ease-settle group-hover:-translate-y-2.5" />
                    <span className="mt-5 block heading text-d4 decoration-honey decoration-2 underline-offset-6 group-hover:underline">{p.short}</span>
                    {p.tasting && <span className="mt-1 block text-[0.9375rem] text-muted-foreground max-sm:hidden">{p.tasting}</span>}
                  </Link>
                </li>
              ))}
            </ul>
            {product.contents.length > inside.length && (
              <p className="mt-10 text-center text-lg text-muted-foreground">
                {t(
                  `و ${product.contents.slice(inside.length).join(" و ")}.`,
                  `And ${product.contents.slice(inside.length).map((c) => c.charAt(0).toLowerCase() + c.slice(1)).join(", ")}.`,
                )}
              </p>
            )}
          </div>
          <Edge shape="lean" className="text-cream" />
        </section>
      )}

      {(goodWith.length > 0 || cookWith.length > 0) && inside.length === 0 && (
        <section aria-labelledby="good-with" className="relative mt-[clamp(2rem,6vw,6rem)] bg-wax pt-8 pb-[clamp(6rem,13vw,12rem)] md:pt-12">
          <Edge at="top" shape="dome" className="text-wax" />
          <div className="shell text-center">
            <h2 id="good-with" className="text-d4 text-muted-foreground">
              {goodWith.length ? t("با چه بخوریم", "Good with") : t("با این می‌پزیم", "Recipes that use it")}
            </h2>
            {goodWith.length > 0 && (
              <ul className="mx-auto mt-3 flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-1 heading text-d2 md:gap-x-9 lg:text-[clamp(2.75rem,5vw,4.75rem)] lg:leading-[1.35]">
                {goodWith.map((g, i) => (
                  <li key={g} data-reveal style={{ "--i": i } as React.CSSProperties} className="flex items-center gap-x-6 md:gap-x-9">
                    {i > 0 && <span aria-hidden className="size-3 rotate-45 rounded-[14%_50%_50%_50%] bg-honey max-sm:hidden md:size-4.5" />}
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                    {i < goodWith.length - 1 && <span className="sr-only">,</span>}
                  </li>
                ))}
              </ul>
            )}
            {product.pfund != null && (
              <Link href="/find" className="textlink mt-6 inline-block py-1 text-lg">
                {t("برای چیز دیگری می‌خواهید؟", "Match a honey to something else")}
              </Link>
            )}
            {cookWith.length > 0 && (
              <ul className="mx-auto mt-12 flex max-w-6xl justify-center gap-x-5 md:mt-16 md:gap-x-14">
                {cookWith.map((r, i) => (
                  <li key={r.id} className={cn("w-full max-w-88", i === 1 && "mt-10 md:mt-16", i === 2 && "max-md:hidden")}>
                    <RecipeCard recipe={r} sizes="(min-width: 1024px) 22rem, 46vw" />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Edge shape="swell" className="text-background" />
        </section>
      )}

      <div className="shell grid gap-x-20 gap-y-16 pt-10 pb-[clamp(4rem,8vw,8rem)] lg:grid-cols-2 xl:gap-x-28">
        <section aria-labelledby="details">
          <h2 id="details" className="text-d2">
            {t("خوب است بدانید", "Good to know")}
          </h2>
          <Accordion type="multiple" defaultValue={["details"]} className="mt-4 [&_[data-slot=accordion-trigger]]:py-5 [&_[data-slot=accordion-trigger]]:text-lg">
            <AccordionItem value="details">
              <AccordionTrigger>{t("مشخصات", "Details")}</AccordionTrigger>
              <AccordionContent className="text-base">
                <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-2.5">
                  {product.tasting && (
                    <>
                      <dt className="text-foreground">{t("مزه", "Tastes of")}</dt>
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
                <AccordionTrigger>{t("توی بسته", "In the box")}</AccordionTrigger>
                <AccordionContent className="text-base">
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
              <AccordionContent className="text-base">
                <p>{product.storage}</p>
                {isFood && <p className="mt-3">{t("عسل برای نوزاد زیر یک سال مناسب نیست.", "Honey is not suitable for babies under 12 months.")}</p>}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>{t("ارسال و بازگشت", "Shipping and returns")}</AccordionTrigger>
              <AccordionContent className="text-base">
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
            <h2 id="reviews-title" className="text-d2">
              {t("نظرها", "Reviews")}
            </h2>
            {product.rating && <Stars lang={lang} average={product.rating.average} count={product.rating.count} />}
          </div>
          {reviews.length > 0 ? (
            <ul className="mt-6 grid gap-8">
              {reviews.map((r) => (
                <li key={r.id}>
                  <Stars lang={lang} average={r.rating} />
                  <h3 className="mt-2 text-d4">
                    <bdi>{r.title}</bdi>
                  </h3>
                  <p className="mt-1.5 max-w-[60ch]" dir="auto">
                    {r.body}
                  </p>
                  <p className="mt-2 text-[0.9375rem] text-muted-foreground">
                    <bdi>{r.author}</bdi>
                    {t("، ", ", ")}
                    {longDate(lang, r.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-lg">{t("هنوز کسی نظری ننوشته است.", "No reviews yet.")}</p>
          )}
          <p className="mt-2 text-muted-foreground">{t("فقط کسی که این محصول را خریده می‌تواند نظر بنویسد.", "Only people who have bought this product can review it.")}</p>
          <Suspense fallback={null}>
            <WriteReview lang={lang} productId={product.id} slug={product.slug} />
          </Suspense>
        </section>
      </div>

      <section className="shell overflow-hidden pb-24 md:pb-36" aria-labelledby="related">
        <h2 id="related" className="mb-8 text-d2 md:mb-4">
          {t("کنار این‌ها هم بنشینید", "You might also like")}
        </h2>
        <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-6 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-10 md:overflow-visible md:px-0">
          {related.map((p, i) => (
            <li key={p.id} className={cn("grid w-[62vw] max-w-72 shrink-0 snap-start md:w-auto md:max-w-none", i % 2 === 0 && "md:mt-20 md:-mb-20")}>
              <ProductCard product={toCard(p)} at={i + 1} sizes="(min-width: 768px) 20rem, 62vw" />
            </li>
          ))}
        </ul>
        <div aria-hidden className="md:h-20" />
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
  return text ? <p className="mt-5 text-muted-foreground">{text}</p> : null;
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
