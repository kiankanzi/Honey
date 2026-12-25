import { toCard } from "@/lib/card";
import { paragraphs } from "@/lib/format";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Go } from "./heading";
import { Jar } from "./jar";
import { Link } from "./lang";
import { Photo } from "./photo";

/** Products named in a set's contents list, in that order. */
export const insideOf = (set: Pick<ProductView, "contents">, catalog: ProductView[]) =>
  set.contents.flatMap((line) => catalog.filter((p) => p.pfund != null && Object.values(p.names).some((name) => line.toLowerCase().includes(name.toLowerCase()))));

/** The set of the season: its table on one side, what's in it and the price on the other. */
export async function SeasonalOffer({ product, catalog, className }: { product: ProductView; catalog: ProductView[]; className?: string }) {
  const lang = await pageLang();
  const t = two(lang);
  const jars = insideOf(product, catalog).filter((p) => cutoutFor(p.slug));
  return (
    <section data-product aria-labelledby="season" className={cn("panel grid gap-x-4 p-2.5 shadow-floating! lg:grid-cols-2", className)}>
      <div className="relative overflow-hidden rounded-md max-lg:aspect-[1.4] lg:min-h-[30rem]">
        <Photo
          src="/images/fa/yalda.webp"
          alt={t("انار، خرمالو، گردو و یک کاسه عسل کنار شمع‌های روشن", "Pomegranates, persimmons, walnuts and a bowl of honey beside lit candles")}
          sizes="(min-width: 1024px) 40rem, calc(100vw - 3.25rem)"
        />
      </div>
      <div className="flex flex-col justify-center px-2.5 pt-6 pb-3 lg:px-8 lg:py-10">
        <h2 id="season" data-reveal className="underlined text-d2">
          {product.name}
        </h2>
        <p className="mt-4 text-[1.0625rem] text-pretty text-muted-foreground">{paragraphs(product.description)[0]}</p>
        {jars.length > 0 && (
          <ul className="mt-6 grid grid-cols-3 gap-2.5">
            {jars.slice(0, 3).map((p) => (
              <li key={p.id}>
                <Link href={`/shop/${p.slug}`} className="group block text-center">
                  <span {...roomProps(roomFor(p))} className="room flex aspect-[1.15] items-end justify-center rounded-md pb-2.5">
                    <Jar src={cutoutFor(p.slug)!} sizes="6rem" className="w-[46%] transition-transform duration-500 ease-settle group-hover:-translate-y-1" />
                  </span>
                  <span className="mt-2 block text-sm leading-tight font-semibold underline-offset-4 group-hover:underline">{p.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <AddButton product={toCard(product)} label={t("افزودن بسته", "Add the set")} price className="px-5 max-sm:w-full sm:min-w-64" />
          <Link href={`/shop/${product.slug}`} className="group inline-flex items-center gap-2 py-1.5 font-bold text-brand">
            {t("داخل بسته چیست", "See what’s inside")}
            <Go />
          </Link>
        </div>
      </div>
    </section>
  );
}
