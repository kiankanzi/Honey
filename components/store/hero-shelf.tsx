import Image from "next/image";
import Link from "next/link";
import type { ProductView } from "@/lib/types";
import { money } from "@/lib/format";
import { gradeFor, grades, scaleGradient, scalePosition } from "@/lib/honey";

/** Honeys with a cut-out photograph. Anything else in the catalogue is left off the shelf. */
const cutouts: Record<string, string> = {
  "acacia-honey": "/images/cutout-acacia.webp",
  "lavender-honey": "/images/cutout-lavender.webp",
  "wildflower-raw-honey": "/images/cutout-wildflower.webp",
  "chestnut-honey": "/images/cutout-chestnut.webp",
  "forest-honey": "/images/cutout-forest.webp",
};

/**
 * The page itself is the shelf: jars stand on its edge, and the edge is the honey colour scale.
 * On wide screens every jar stands at its true position on that scale.
 */
export function HeroShelf({ products }: { products: ProductView[] }) {
  const jars = products
    .filter((p) => p.pfund != null && cutouts[p.slug])
    .sort((a, b) => a.pfund! - b.pfund!);

  return (
    <div className="relative">
      <div className="absolute inset-x-0 bottom-0 h-34 bg-cream lg:h-31" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-34 h-2.5 lg:bottom-31"
        style={{ background: `linear-gradient(to right, ${grades[0].swatch} 50%, ${grades[grades.length - 1].swatch} 50%)` }}
      >
        <div className="mx-auto h-full max-w-[88rem]" style={{ background: scaleGradient }} />
      </div>
      <ul
        className="no-scrollbar relative flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 md:gap-6 md:px-8 lg:mx-auto lg:block lg:h-[calc(var(--jar)*1.149+7.75rem)] lg:max-w-[88rem] lg:overflow-visible lg:px-0"
        style={{ "--jar": "min(15.6vw, 14.25rem)" } as React.CSSProperties}
      >
        {jars.map((p) => (
          <li
            key={p.id}
            className="relative w-[46vw] max-w-52 shrink-0 snap-center lg:absolute lg:bottom-0 lg:left-(--at) lg:w-(--jar) lg:max-w-none lg:-translate-x-1/2"
            style={{ "--at": `${scalePosition(p.pfund!)}%` } as React.CSSProperties}
          >
            <Link href={`/shop/${p.slug}`} className="group block text-charcoal focus-visible:outline-gold">
              <Image
                src={cutouts[p.slug]}
                alt={p.images[0]?.alt ?? p.name}
                width={760}
                height={873}
                sizes="(min-width: 1024px) 15rem, 46vw"
                loading="eager"
                className="relative h-auto w-full"
              />
              <span className="flex h-34 flex-col pt-4 text-center lg:h-31">
                <span className="font-heading text-[1.1875rem] leading-tight decoration-1 underline-offset-4 group-hover:underline">
                  {p.name.replace(" raw honey", "").replace(" honey", "")}
                </span>
                <span className="mt-1 text-sm text-olive-ink">{gradeFor(p.pfund!).name}</span>
                <span className="mt-0.5 text-sm tabular-nums">From {money(p.fromCents)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
