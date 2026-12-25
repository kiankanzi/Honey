import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toCard } from "@/lib/card";
import { money } from "@/lib/format";
import { cutoutFor, shortName } from "@/lib/honey";
import type { ProductView } from "@/lib/types";
import { AddButton } from "./add-button";
import { Jar } from "./jar";
import { Photo } from "./photo";

/** Products named in a set's contents list, in that order. */
export const insideOf = (set: Pick<ProductView, "contents">, catalog: ProductView[]) =>
  set.contents.flatMap((line) => catalog.filter((p) => p.pfund != null && line.toLowerCase().startsWith(p.name.toLowerCase())));

/** The set, opened out: the jars that are in it stand in front of where they're from. */
export function SeasonalOffer({ product, catalog }: { product: ProductView; catalog: ProductView[] }) {
  const jars = insideOf(product, catalog).filter((p) => cutoutFor(p.slug));
  const [pack, scene] = product.images;
  const back = scene ?? pack;
  return (
    <section data-product data-tone="dark" aria-labelledby="season" className="room relative overflow-hidden" style={{ "--wall": "#34170f", "--glow": "#5e2d1c" } as React.CSSProperties}>
      {back && <Photo src={back.src} alt="" sizes="100vw" className="opacity-40" />}
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--wall)_12%,transparent_75%),linear-gradient(to_right,var(--wall)_8%,transparent_70%)]" />
      <div className="shell relative grid items-end gap-x-12 gap-y-10 pt-14 pb-14 md:pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-28 lg:pb-24">
        <div>
          <h2 id="season" className="text-d2">
            {product.name}
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-pretty text-muted-foreground">{product.description.split("\n\n")[0]}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <AddButton product={toCard(product)} label={`Add the set, ${money(product.fromCents)}`} />
            <Button asChild variant="outline" size="lg">
              <Link href={`/shop/${product.slug}`}>See details</Link>
            </Button>
          </div>
        </div>
        {jars.length > 0 ? (
          <ul className="grid items-end gap-3 max-lg:order-first md:gap-5" style={{ gridTemplateColumns: `repeat(${jars.length}, minmax(0, 1fr))` }}>
            {jars.map((p) => (
              <li key={p.id}>
                <Link href={`/shop/${p.slug}`} className="group block text-center">
                  <Jar src={cutoutFor(p.slug)!} sizes="(min-width: 1024px) 15rem, 30vw" className="transition-transform duration-500 ease-settle group-hover:-translate-y-2" />
                  <span className="mt-4 block text-[0.9375rem] leading-tight decoration-1 underline-offset-4 group-hover:underline md:text-lg">{shortName(p.name)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl">
            <Photo src={pack?.src ?? ""} alt={pack?.alt ?? product.name} sizes="(min-width: 1024px) 46rem, 100vw" />
          </div>
        )}
      </div>
    </section>
  );
}
