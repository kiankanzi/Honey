"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Quantity({
  value,
  max,
  onChange,
  label,
  compact,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
  compact?: boolean;
}) {
  const button = cn(
    "grid place-items-center transition-colors hover:bg-muted disabled:opacity-35 disabled:hover:bg-transparent",
    compact ? "size-10" : "h-full w-12",
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center rounded-md border border-input", compact ? "h-10" : "h-13")}
    >
      <button type="button" className={cn(button, "rounded-s-[4px]")} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" aria-hidden />
        <span className="sr-only">One fewer</span>
      </button>
      <span aria-live="polite" className="w-8 text-center tabular-nums">
        {value}
      </span>
      <button type="button" className={cn(button, "rounded-e-[4px]")} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" aria-hidden />
        <span className="sr-only">One more</span>
      </button>
    </div>
  );
}
