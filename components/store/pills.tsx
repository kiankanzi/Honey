"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** A row of choices where the highlight slides to the one you pick. On a phone the row scrolls. */
export function Pills({
  id,
  label,
  items,
  value,
  onChange,
  className,
}: {
  /** Different for each row on a page, so highlights don't jump between rows. */
  id: string;
  label: string;
  items: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  // The chosen one may be past the edge.
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (on && row.current) row.current.scrollTo({ left: on.offsetLeft - 20, behavior: "smooth" });
  }, [value]);
  return (
    <div ref={row} role="group" aria-label={label} className={cn("no-scrollbar relative -mx-5 flex gap-1 overflow-x-auto px-5 md:-mx-8 md:px-8 lg:mx-0 lg:px-0", className)}>
      {items.map((c) => {
        const on = value === c.value;
        return (
          <button
            key={c.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(c.value)}
            className={cn("relative h-11 shrink-0 rounded-full px-4 text-[0.9375rem] transition-colors duration-200", on ? "text-primary-foreground" : "hover:bg-muted")}
          >
            {on && <motion.span layoutId={id} aria-hidden transition={{ type: "spring", duration: 0.5, bounce: 0.06 }} className="absolute inset-0 rounded-full bg-primary" />}
            <span className="relative">
              {c.label}
              {c.count != null && <span className={cn("ms-1.5 text-sm tabular-nums", on ? "opacity-80" : "text-muted-foreground")}>{c.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
