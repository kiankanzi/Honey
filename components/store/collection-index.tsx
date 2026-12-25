import { cn } from "@/lib/utils";
import { Go } from "./heading";
import { Link } from "./lang";
import { Photo } from "./photo";

export type Collection = { href: string; name: string; line: string; image: string };

/** The ways into the shop: one shelf with a large photo, and the others as small cards beside it. */
export function CollectionIndex({ items, className }: { items: Collection[]; className?: string }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-4", className)}>
      <Link href={lead.href} data-reveal className="panel panel-press group flex flex-col p-2.5">
        <span className="relative block min-h-52 flex-1 overflow-hidden rounded-md max-lg:aspect-[2.1]">
          <Photo src={lead.image} alt="" sizes="(min-width: 1024px) 32rem, calc(100vw - 3.25rem)" />
        </span>
        <span className="flex items-center justify-between gap-4 px-2.5 pt-3.5 pb-1.5">
          <span>
            <span className="heading block text-d4">{lead.name}</span>
            <span className="block text-[0.9375rem] text-muted-foreground tabular-nums">{lead.line}</span>
          </span>
          <Go className="text-brand" />
        </span>
      </Link>
      <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 lg:gap-4">
        {rest.map((item, i) => (
          <li key={item.href} data-reveal style={{ "--i": i } as React.CSSProperties} className="grid last:odd:col-span-2">
            <Link href={item.href} className="panel panel-press flex gap-3 p-2.5 max-sm:flex-col sm:items-center lg:gap-4">
              <span className="relative block size-16 shrink-0 overflow-hidden rounded-md bg-secondary lg:size-24">
                <Photo src={item.image} alt="" sizes="(min-width: 1024px) 6rem, 4rem" />
              </span>
              <span className="min-w-0 max-sm:px-1 max-sm:pb-1">
                <span className="block leading-snug font-bold lg:text-lg">{item.name}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground tabular-nums">{item.line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
