"use client";

import Counter from "@/components/reactbits/Counter";
import { cn } from "@/lib/utils";
import { useLang } from "./lang";

/** Digits roll when the amount changes, so a new size or quantity is noticed. */
export function LivePrice({ toman, className }: { toman: number; className?: string }) {
  const lang = useLang();
  return (
    <span className={cn("inline-flex items-baseline gap-[0.3em] whitespace-nowrap tabular-nums", className)}>
      <Counter value={toman} locale={lang === "fa" ? "fa-IR" : "en-US"} fontSize="1em" tabular={false} intro={false} bounce={0} duration={0.45} motionBlur={false} />
      <span className="text-[0.68em] font-normal opacity-80">{lang === "fa" ? "تومان" : "toman"}</span>
    </span>
  );
}
