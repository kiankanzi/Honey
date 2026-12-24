import Link from "next/link";
import { gradeFor, scaleGradient, scalePosition } from "@/lib/honey";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Every honey we sell at its place on the colour scale. A plain list on small screens. */
export function ColourScale({ products, className }: { products: ProductView[]; className?: string }) {
  // Placed from right to left. A label that would run into one already placed goes a row lower,
  // so no marker line ever crosses a name.
  const WIDTH = 14;
  const placed: { p: ProductView; at: number; flip: boolean; from: number; row: number }[] = [];
  for (const p of [...products].sort((a, b) => b.pfund! - a.pfund!)) {
    const at = scalePosition(p.pfund!);
    const flip = at > 84;
    const from = flip ? at - WIDTH : at;
    const hits = placed.filter((o) => o.from < from + WIDTH && o.at >= at).map((o) => o.row);
    placed.push({ p, at, flip, from, row: Math.min(2, Math.max(-1, ...hits) + 1) });
  }
  const honeys = placed.reverse();
  return (
    <div className={className}>
      <div aria-hidden className="h-4 rounded-[2px] md:h-6" style={{ background: scaleGradient }} />
      <ul className="relative max-md:mt-2 md:h-34">
        {honeys.map(({ p, at, flip, row }) => (
          <li
            key={p.id}
            style={{ "--at": `${at}%` } as React.CSSProperties}
            className={cn(
              "max-md:flex max-md:items-center max-md:gap-3 max-md:border-b md:absolute md:left-(--at) md:border-charcoal/35",
              flip ? "md:-translate-x-full md:border-e md:pe-3 md:text-end" : "md:border-s md:ps-3",
              ["md:pt-4", "md:pt-20", "md:pt-36"][row],
            )}
          >
            <span aria-hidden className="size-4 rounded-full md:hidden" style={{ background: gradeFor(p.pfund!).swatch }} />
            <Link href={`/shop/${p.slug}`} className="block max-md:flex max-md:flex-1 max-md:items-baseline max-md:justify-between max-md:py-3 hover:underline">
              <span className="block font-heading text-xl leading-tight whitespace-nowrap">{p.name.replace(/( raw)? honey$/i, "")}</span>
              <span className="text-sm whitespace-nowrap text-muted-foreground">
                {gradeFor(p.pfund!).name}, {p.pfund} mm
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
