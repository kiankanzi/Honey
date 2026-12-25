import { toCard } from "@/lib/card";
import { cutoutFor } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Edge } from "./edge";
import { Jar } from "./jar";
import { Link } from "./lang";
import { Photo } from "./photo";

/** Products named in a set's contents list, in that order. */
export const insideOf = (set: Pick<ProductView, "contents">, catalog: ProductView[]) =>
  set.contents.flatMap((line) => catalog.filter((p) => p.pfund != null && Object.values(p.names).some((name) => line.toLowerCase().includes(name.toLowerCase()))));

/** The long night at the end of autumn: one table, and the set that goes on it. */
export async function SeasonalOffer({ product, catalog, edge, className }: { product: ProductView; catalog: ProductView[]; /** Ends in the page colour, along a curve. */ edge?: boolean; className?: string }) {
  const lang = await pageLang();
  const t = two(lang);
  const jars = insideOf(product, catalog).filter((p) => cutoutFor(p.slug));
  return (
    <section data-product aria-labelledby="season" className={cn("on-night relative overflow-hidden [--background:#070404]", className)}>
      <div className="relative aspect-[1.05] md:absolute md:inset-0 md:aspect-auto">
        <Photo
          src="/images/fa/yalda-dark.webp"
          alt={t("انار، خرمالو، گردو و یک کاسه عسل کنار شمع‌های روشن", "Pomegranates, persimmons, walnuts and a bowl of honey beside lit candles")}
          sizes="(min-width: 768px) 100vw, 160vw"
          className="object-[18%_50%] md:object-center ltr:-scale-x-100"
        />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,var(--background),transparent)] md:hidden" />
      </div>
      <div className="shell relative md:flex md:min-h-[min(54rem,60vw)] md:items-center md:py-28">
        <div className="pb-20 max-md:-mt-6 md:w-[43%] md:pb-0" data-reveal>
          <h2 id="season" className="text-d2">
            {product.name}
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg text-pretty text-muted-foreground">{product.description.split("\n\n")[0]}</p>
          {jars.length > 0 && (
            <ul className="mt-6 flex items-end gap-3 md:gap-5">
              {jars.map((p) => (
                <li key={p.id} className="w-[28%] max-w-32">
                  <Link href={`/shop/${p.slug}`} className="group block text-center">
                    <Jar src={cutoutFor(p.slug)!} sizes="8rem" className="transition-transform duration-700 ease-settle group-hover:-translate-y-1.5" />
                    <span className="mt-3 block text-[0.9375rem] leading-tight decoration-1 underline-offset-4 group-hover:underline">{p.short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <AddButton product={toCard(product)} label={t("افزودن بسته", "Add the set")} price className="min-w-64" />
            <Link href={`/shop/${product.slug}`} className="textlink py-2 font-medium">
              {t("داخل بسته چیست", "See what’s inside")}
            </Link>
          </div>
        </div>
      </div>
      {edge && <Edge shape="swell" className="text-cream" />}
    </section>
  );
}
