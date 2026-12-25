"use client";

import Counter from "@/components/reactbits/Counter";
import { cn } from "@/lib/utils";

const format = { style: "currency", currency: "USD" } as const;

/** Digits roll when the amount changes, so a new size or quantity is noticed. */
export function LivePrice({ cents, className }: { cents: number; className?: string }) {
  return (
    <Counter
      value={cents / 100}
      format={format}
      fontSize="1em"
      intro={false}
      bounce={0}
      duration={0.45}
      motionBlur={false}
      className={cn("tabular-nums", className)}
    />
  );
}
