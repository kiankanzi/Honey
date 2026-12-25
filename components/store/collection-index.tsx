import Link from "next/link";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

export type Collection = { href: string; name: string; line: string; image: string };

/** Six ways into the shop, in a row you can take in at once. */
export function CollectionIndex({ items, className }: { items: Collection[]; className?: string }) {
  return (
    <ul className={cn("no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 lg:gap-6", className)}>
      {items.map((item) => (
        <li key={item.href} className="w-[34vw] max-w-40 shrink-0 snap-start md:w-auto md:max-w-none">
          <Link href={item.href} className="group block">
            <span className="jar-shape relative block aspect-square overflow-hidden bg-ivory">
              <Photo src={item.image} alt="" sizes="(min-width: 768px) 14rem, 34vw" className="transition-transform duration-600 ease-settle group-hover:scale-[1.04]" />
            </span>
            <span className="mt-3 block font-heading text-[1.1875rem] leading-tight decoration-1 underline-offset-4 group-hover:underline">{item.name}</span>
            <span className="mt-1 block text-[0.9375rem] text-muted-foreground">{item.line}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
