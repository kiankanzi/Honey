import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toCard } from "@/lib/card";
import { money } from "@/lib/format";
import type { ProductView } from "@/lib/types";
import { AddButton } from "./add-button";
import { Photo } from "./photo";

export function SeasonalOffer({ product }: { product: ProductView }) {
  const [pack, scene] = product.images;
  return (
    <section aria-labelledby="season" className="bg-ivory">
      <div className="shell grid gap-x-16 gap-y-10 py-14 md:py-20 lg:grid-cols-12 lg:items-center lg:py-28">
        <div className="lg:col-span-5">
          <h2 id="season" className="text-d2">
            {product.name}
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">
            {product.description.split("\n\n")[0]}
          </p>
          {product.contents.length > 0 && (
            <ul className="mt-6 max-w-sm border-t border-charcoal/15">
              {product.contents.map((c) => (
                <li key={c} className="border-b border-charcoal/15 py-2.5">
                  {c}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <AddButton product={toCard(product)} label={`Add the set, ${money(product.fromCents)}`} />
            <Button asChild variant="outline" size="lg">
              <Link href={`/shop/${product.slug}`}>See details</Link>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-[3fr_2fr] items-end gap-4 md:gap-6 lg:col-span-7">
          <div className="relative aspect-4/5 overflow-hidden rounded-sm">
            <Photo src={pack?.src ?? ""} alt={pack?.alt ?? product.name} sizes="(min-width: 1024px) 28rem, 60vw" />
          </div>
          {scene && (
            <div className="relative aspect-2/3 overflow-hidden rounded-sm">
              <Photo src={scene.src} alt={scene.alt} sizes="(min-width: 1024px) 19rem, 40vw" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
