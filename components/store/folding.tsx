"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A card that is folded on a phone, so a long page stays short, and simply open on anything wider.
 * `head` is always in view. What's folded away keeps its state and can't be reached until it's opened.
 */
export function Folding({
  name,
  head,
  children,
  open: first = false,
  className,
}: {
  /** What a screen reader calls the button that opens it. */
  name: string;
  head: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(first);
  const id = useId();
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="relative max-lg:pe-12">
        {head}
        <span aria-hidden className={cn("absolute end-0 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-secondary text-brand transition-transform duration-500 ease-settle lg:hidden", open && "rotate-180")}>
          <ChevronDown className="size-4.5" strokeWidth={1.75} />
        </span>
        <button type="button" aria-expanded={open} aria-controls={id} aria-label={name} onClick={() => setOpen(!open)} className="absolute -inset-2 rounded-md lg:hidden" />
      </div>
      <div id={id} className={cn("grid flex-1 transition-[grid-template-rows,visibility] duration-500 ease-settle lg:visible! lg:grid-rows-[1fr]!", open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}>
        <div className="-mx-1 flex min-h-0 flex-col overflow-hidden px-1 max-lg:pb-px">{children}</div>
      </div>
    </div>
  );
}
