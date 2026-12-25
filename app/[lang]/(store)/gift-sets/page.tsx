import type { Metadata } from "next";
import { AddButton } from "@/components/store/add-button";
import { AddPair } from "@/components/store/add-pair";
import { Edge } from "@/components/store/edge";
import { GiftBuilder } from "@/components/store/gift-builder";
import { Jar } from "@/components/store/jar";
import { Link } from "@/components/store/lang";
import { Photo } from "@/components/store/photo";
import { insideOf } from "@/components/store/seasonal-offer";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { cutoutFor, roomFor, roomProps, type Room } from "@/lib/honey";
import { two, type Both, type Lang } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/gift-sets",
    t("بسته‌های هدیهٔ عسل", "Honey gift sets"),
    t("جعبهٔ هدیه، مجموعهٔ چشیدن و جفت‌هایی که به هم می‌آیند. هنگام خرید می‌توانید یادداشت هدیه بنویسید.", "Boxed honey sets, a colour-order tasting set, and pairs that go well together. Add a gift message at checkout."),
  );
}

const pairs: { slugs: string[]; title: Both; text: Both }[] = [
  {
    slugs: ["chestnut-honey", "raw-honeycomb"],
    title: { fa: "برای سینی پنیر", en: "For a cheese board" },
    text: { fa: "عسل تلخِ شاه‌بلوط کنار پنیر کهنه، و یک تکه شان برای بقیهٔ سینی.", en: "Bitter chestnut honey for the blue, a cut of comb for everything else." },
  },
  {
    slugs: ["honey-ginger-blend", "forest-honey"],
    title: { fa: "برای کسی که همیشه چای دم کرده", en: "For someone who lives on tea" },
    text: { fa: "زنجبیلی برای عصرها، و عسل تیرهٔ جنگل برای چایی که پررنگ شده.", en: "Ginger for the afternoon, dark forest honey for the pot that has gone strong." },
  },
  {
    slugs: ["acacia-honey", "bee-pollen"],
    title: { fa: "برای اهل صبحانه", en: "For breakfast people" },
    text: { fa: "عسل ملایمی که طعم ماست را نمی‌پوشاند، و گرده که رویش بپاشند.", en: "Mild honey that won’t take over the yogurt, and pollen to scatter on top." },
  },
];

/** The light each set stands in after the first. */
const amber: Room = { wall: "#efc266", glow: "#f8d98f", tone: "light" };
const night: Room = { wall: "#34170f", glow: "#5e2d1c", tone: "dark" };

export default async function GiftSetsPage() {
  const lang = await pageLang();
  const t = two(lang);
  const catalog = await getCatalog(lang);
  const sets = catalog.filter((p) => p.category.slug === "gift-sets").sort((a, b) => a.rank - b.rank);
  const honeys = catalog.filter((p) => p.pfund != null && cutoutFor(p.slug)).sort((a, b) => a.pfund! - b.pfund!);
  return (
    <>
      <section data-opens="dark" className="on-glaze relative mt-[calc(var(--header-h)*-1)] pt-(--header-h)">
        <div className="shell pt-8 pb-[clamp(6rem,12vw,11rem)] md:pt-14">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="rise text-d1">{t("سینی را خودتان بچینید", "Lay the tray yourself")}</h1>
            <p className="rise mx-auto mt-4 max-w-[52ch] text-lg text-pretty text-muted-foreground [--i:1]">
              {t(
                "عسل سال‌ها می‌ماند و کمتر کسی پیدا می‌شود که به کارش نیاید. هر سه شیشه‌ای که می‌خواهید روی سینی بگذارید، یا پایین‌تر یکی از بسته‌های آماده را بردارید.",
                "Honey keeps for years and suits almost anyone. Put any three jars on the tray, or take a set that’s already boxed further down.",
              )}
            </p>
          </div>
          <div className="mt-8 md:mt-10">
            <GiftBuilder honeys={honeys.map(toCard)} />
          </div>
        </div>
        <Edge shape="bowl" className="text-cream" />
      </section>

      {sets.map((p, i) => (i === 0 ? <Boxed key={p.id} lang={lang} set={p} catalog={catalog} /> : <Shelf key={p.id} lang={lang} set={p} catalog={catalog} room={i % 2 ? night : amber} last={i === sets.length - 1} />))}

      <section aria-labelledby="pairs" className="pt-[clamp(3rem,6vw,6rem)] pb-24 md:pb-40">
        <div className="shell">
          <div className="grid items-end gap-x-16 gap-y-3 lg:grid-cols-2">
            <h2 id="pairs" className="text-d2">
              {t("دوتایی‌ها", "Good pairs")}
            </h2>
            <p className="max-w-[52ch] text-lg text-muted-foreground lg:justify-self-end">{t("دو چیزی که کنار هم بهترند، در کوچک‌ترین اندازه.", "Two things that are better together, in their smallest sizes.")}</p>
          </div>
          <ul className="mt-12 grid gap-x-12 gap-y-16 md:mt-16 md:grid-cols-3">
            {pairs.map((pair, at) => {
              const products = pair.slugs.flatMap((s) => catalog.filter((p) => p.slug === s));
              if (products.length !== pair.slugs.length) return null;
              return (
                <li key={pair.title.en} data-product data-reveal style={{ "--i": at } as React.CSSProperties} className={cn("text-center", at === 1 && "md:mt-20", at === 2 && "md:mt-8")}>
                  <div className="mx-auto flex max-w-88 items-center justify-center md:max-w-none">
                    {products.map((p, i) => {
                      const cutout = cutoutFor(p.slug);
                      return (
                        <Link
                          key={p.id}
                          href={`/shop/${p.slug}`}
                          {...(cutout && roomProps(roomFor(p)))}
                          className={cn("group relative flex aspect-square w-[58%] items-end justify-center overflow-hidden", i ? "pebble-2 -ms-[14%] mt-[16%]" : "pebble z-1", cutout ? "room room-light pb-[6%]" : "bg-wax")}
                        >
                          {cutout ? (
                            <Jar src={cutout} alt={p.name} sizes="10rem" className="w-[62%] transition-transform duration-700 ease-settle group-hover:-translate-y-2" />
                          ) : (
                            <Photo src={p.images[0].src} alt={p.name} sizes="16rem" className="transition-[scale] duration-1200 ease-settle group-hover:scale-106" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                  <h3 className="mt-6 text-d3">{pair.title[lang]}</h3>
                  <p className="mx-auto mt-1.5 mb-5 max-w-[34ch] text-pretty text-muted-foreground">{pair.text[lang]}</p>
                  <AddPair products={products.map(toCard)} />
                </li>
              );
            })}
          </ul>
          <p className="mx-auto mt-16 max-w-[60ch] text-center text-pretty text-muted-foreground md:mt-24">
            {t(
              "می‌خواهید مستقیم به دست خودش برسد؟ هنگام خرید نشانی او را بنویسید و پیامتان را در یادداشت بسته بگذارید.",
              "Sending it straight to someone? Enter their address at checkout and write your message in the parcel note.",
            )}
          </p>
        </div>
      </section>
    </>
  );
}

/** The set that comes in a box: a photograph that runs in from the edge of the page. */
function Boxed({ lang, set, catalog }: { lang: Lang; set: ProductView; catalog: ProductView[] }) {
  return (
    <section data-product aria-labelledby={set.slug} className="relative pt-6 pb-[clamp(8rem,14vw,14rem)] md:pt-14">
      <div className="shell grid items-center gap-y-10 lg:min-h-[44rem] lg:grid-cols-2">
        <Words lang={lang} set={set} catalog={catalog} className="max-lg:order-2" />
        <Link href={`/shop/${set.slug}`} tabIndex={-1} aria-hidden className="group -ms-5 block aspect-[1.05] overflow-hidden rounded-e-[44vw] bg-wax max-lg:w-[94%] max-md:-ms-5 md:max-lg:-ms-8 lg:absolute lg:inset-y-0 lg:end-0 lg:top-10 lg:bottom-[clamp(6rem,11vw,11rem)] lg:ms-0 lg:aspect-auto lg:w-[50vw] lg:rounded-s-[24vw] lg:rounded-e-none">
          <span className="relative block size-full">
            <Photo src={set.images[0].src} alt="" quality={85} sizes="(min-width: 1024px) 50vw, 94vw" className="object-[50%_68%] transition-[scale] duration-[1600ms] ease-settle group-hover:scale-104" />
          </span>
        </Link>
      </div>
    </section>
  );
}

/** A set as its own jars, standing in a row in one light. Each shelf flows into the next. */
function Shelf({ lang, set, catalog, room, last }: { lang: Lang; set: ProductView; catalog: ProductView[]; room: Room; last: boolean }) {
  const jars = insideOf(set, catalog).filter((p) => cutoutFor(p.slug));
  return (
    <section data-product aria-labelledby={set.slug} {...roomProps(room)} className="room relative bg-[radial-gradient(ellipse_52%_44%_at_36%_50%,var(--glow),transparent)] pt-8 pb-[clamp(8rem,15vw,15rem)] md:pt-10 ltr:bg-[radial-gradient(ellipse_52%_44%_at_64%_50%,var(--glow),transparent)]">
      <Edge at="top" shape="lean" className="text-(--wall)" />
      <div className="shell grid items-end gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <Words lang={lang} set={set} catalog={catalog} />
        {jars.length ? (
          <ul className="flex justify-center gap-[1.5%]">
            {jars.map((jar, i) => (
              <li key={jar.id} data-reveal style={{ "--i": i } as React.CSSProperties} className="min-w-0 flex-1 text-center lg:max-w-60">
                <Link href={`/shop/${jar.slug}`} className="group block">
                  <Jar src={cutoutFor(jar.slug)!} sizes="(min-width: 1024px) 15rem, 30vw" className="transition-transform duration-700 ease-settle group-hover:-translate-y-2.5" />
                  <span className={cn("mt-4 block leading-snug decoration-1 underline-offset-4 group-hover:underline", jars.length > 3 && "max-sm:text-sm")}>{jar.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="pebble relative aspect-4/3 overflow-hidden">
            <Photo src={set.images[0].src} alt="" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        )}
      </div>
      {last && <Edge shape="swell" className="text-cream" />}
    </section>
  );
}

function Words({ lang, set, catalog, className }: { lang: Lang; set: ProductView; catalog: ProductView[]; className?: string }) {
  const t = two(lang);
  const inside = insideOf(set, catalog);
  const rest = set.contents.slice(inside.length);
  const names = inside.length ? inside.map((p) => p.short) : [];
  return (
    <div className={cn("relative z-2", className)} data-reveal>
      <h2 id={set.slug} className="text-d2">
        <Link href={`/shop/${set.slug}`} className="decoration-honey decoration-2 underline-offset-[0.2em] hover:underline">
          {set.name}
        </Link>
      </h2>
      <p className="mt-3 max-w-[44ch] text-lg text-pretty text-muted-foreground">{set.summary}</p>
      <p className="mt-4 max-w-[44ch] text-pretty">
        <span className="font-semibold">{t("توی بسته: ", "Inside: ")}</span>
        {[...names, ...rest.map((c) => (lang === "en" ? c.charAt(0).toLowerCase() + c.slice(1) : c))].join(t("، ", ", "))}
      </p>
      <AddButton product={toCard(set)} price className="mt-7 min-w-72 px-6" />
    </div>
  );
}
