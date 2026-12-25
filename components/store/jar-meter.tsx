"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLang, useTwo } from "./lang";
import { settle } from "./motion";

/** A jar that fills up. `level` runs from 0 to 1. */
export function JarMeter({ level, className }: { level: number; className?: string }) {
  const id = useId();
  const y = 46 - 32 * Math.min(1, Math.max(0, level));
  return (
    <svg viewBox="0 0 40 50" aria-hidden className={cn("h-13 w-auto shrink-0", className)}>
      <defs>
        <clipPath id={id}>
          <rect x="3" y="10" width="34" height="37" rx="7" />
        </clipPath>
      </defs>
      <rect x="3" y="10" width="34" height="37" rx="7" fill="#fdf8ee" />
      <g clipPath={`url(#${id})`}>
        <motion.g initial={false} animate={{ y }} transition={{ duration: 0.7, ease: settle }}>
          <rect x="0" y="0" width="40" height="50" fill="#d18a20" />
          <rect x="0" y="0" width="40" height="2.5" fill="#e6ae3e" />
        </motion.g>
      </g>
      <rect x="3" y="10" width="34" height="37" rx="7" fill="none" stroke="#33200f" strokeOpacity="0.35" />
      <rect x="4" y="2" width="32" height="8" rx="2.5" fill="#c99a6b" />
    </svg>
  );
}

/** How close an order is to free shipping, in words and as a jar filling up. */
export function FreeShipping({ subtotal, freeOver, className }: { subtotal: number; freeOver: number; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  if (freeOver <= 0) return <p className={cn("text-sm text-muted-foreground", className)}>{t("هزینهٔ ارسال هنگام ثبت سفارش حساب می‌شود.", "Shipping is worked out at checkout.")}</p>;
  const missing = freeOver - subtotal;
  return (
    <div className={cn("flex items-center gap-3.5", className)}>
      <JarMeter level={subtotal / freeOver} />
      <p className="text-[0.9375rem] leading-snug text-pretty">
        {missing > 0
          ? t(`${money(lang, missing)} دیگر تا ارسال رایگان.`, `Add ${money(lang, missing)} more for free standard shipping.`)
          : t("ارسال معمولی این سفارش رایگان است.", "Standard shipping is free on this order.")}
      </p>
    </div>
  );
}
