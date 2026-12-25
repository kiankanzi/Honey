"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useLang } from "./lang";
import { settle } from "./motion";

/** A row of choices in one card, where the highlight slides to the one you pick. On a phone the row scrolls. */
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
  const lang = useLang();
  const row = useRef<HTMLDivElement>(null);
  // The chosen one may be past the edge.
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!on || !row.current) return;
    const [box, own] = [row.current.getBoundingClientRect(), on.getBoundingClientRect()];
    row.current.scrollBy({ left: own.left + own.width / 2 - box.left - box.width / 2, behavior: "smooth" });
  }, [value]);
  return (
    <div className={cn("panel max-w-full overflow-hidden rounded-xl! p-1.5", className)}>
      <div ref={row} role="group" aria-label={label} className="no-scrollbar flex gap-1 overflow-x-auto rounded-[10px]">
        {items.map((c) => {
          const on = value === c.value;
          return (
            <button
              key={c.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(c.value)}
              className={cn("relative h-11 shrink-0 rounded-[10px] px-4 text-[0.9375rem] font-semibold transition-colors duration-300", !on && "hover:bg-muted")}
            >
              {on && <motion.span layoutId={id} aria-hidden transition={{ duration: 0.5, ease: settle }} className="absolute inset-0 rounded-[10px] bg-primary" />}
              <span className="relative">
                {c.label}
                {c.count != null && <span className={cn("ms-1.5 text-sm font-medium tabular-nums", on ? "opacity-75" : "text-muted-foreground")}>{number(lang, c.count)}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
