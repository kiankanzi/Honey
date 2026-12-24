"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

export type Collection = { href: string; name: string; line: string; image: string; alt: string };

/** An index you read down. The photograph follows whichever name you're on. */
export function CollectionIndex({ items }: { items: Collection[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <ul className="border-t max-sm:border-0">
        {items.map((item, i) => (
          <li
            key={item.href}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            onFocus={() => setActive(i)}
            className="border-b"
          >
            <Link href={item.href} className="group flex items-center gap-5 py-4 md:py-5">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-sm bg-ivory lg:hidden">
                <Photo src={item.image} alt="" sizes="64px" />
              </span>
              <span className="flex flex-1 flex-col gap-x-8 sm:flex-row sm:items-baseline sm:justify-between">
                <span
                  className={cn(
                    "font-heading text-d3 transition-colors duration-200 lg:text-[2.5rem] lg:leading-tight",
                    i === active ? "lg:text-forest" : "lg:text-olive-ink/75",
                  )}
                >
                  {item.name}
                </span>
                <span className="text-[0.9375rem] text-muted-foreground sm:text-end">{item.line}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="relative hidden overflow-hidden rounded-sm bg-ivory lg:block" aria-hidden>
        {items.map((item, i) => (
          <Photo
            key={item.href}
            src={item.image}
            alt=""
            sizes="(min-width: 1024px) 36rem, 1px"
            className={cn("transition-opacity duration-300 ease-settle", i === active ? "opacity-100" : "opacity-0")}
          />
        ))}
      </div>
    </div>
  );
}
