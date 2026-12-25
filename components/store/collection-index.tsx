import { cn } from "@/lib/utils";
import { Link } from "./lang";
import { Photo } from "./photo";

export type Collection = { href: string; name: string; line: string; image: string };

/*
 * Six pictures laid out by hand, the way you'd put prints down on a table. Each has its own size,
 * shape and height, and the names sit where there's room for them.
 */
const spots = [
  { at: "col-span-7 lg:col-span-4", shape: "aspect-[0.92] pebble-3" },
  { at: "col-span-5 mt-16 lg:col-span-3 lg:mt-28", shape: "aspect-square rounded-full" },
  { at: "col-span-5 -mt-6 lg:col-span-5 lg:mt-4", shape: "aspect-[0.9] pebble lg:aspect-[1.3]" },
  { at: "col-span-7 mt-4 lg:col-span-5 lg:-mt-2", shape: "aspect-[1.18] pebble-2 lg:aspect-[1.36]" },
  { at: "col-span-7 lg:col-span-4 lg:mt-14", shape: "aspect-[1.1] pebble-4" },
  { at: "col-span-5 mt-10 lg:col-span-3 lg:-mt-6", shape: "aspect-[0.92] pebble-3 lg:aspect-[0.86]" },
];

/** Six ways into the shop. */
export function CollectionIndex({ items, className }: { items: Collection[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-12 items-start gap-x-4 gap-y-8 md:gap-x-8 lg:gap-x-10 lg:gap-y-12", className)}>
      {items.map((item, i) => {
        const spot = spots[i % spots.length];
        return (
          <li key={item.href} className={spot.at}>
            <Link href={item.href} className="group block">
              <span data-reveal="fill" className={cn("relative block overflow-hidden bg-wax transition-[border-radius]! duration-1000! ease-settle group-hover:rounded-[50%]", spot.shape)}>
                <Photo src={item.image} alt="" sizes="(min-width: 1024px) 32vw, 60vw" />
              </span>
              <span className="mt-4 block text-center">
                <span className="heading block text-d4 md:text-d3">{item.name}</span>
                <span className="block text-[0.9375rem] text-muted-foreground tabular-nums">{item.line}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
