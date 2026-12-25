"use client";

import { Check, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tastes, textures, uses, type Reason, type Wish } from "@/lib/finder";
import { cn } from "@/lib/utils";
import type { Both } from "@/lib/i18n";
import { Go } from "./heading";
import { Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";

/** The three questions, each with its answers as boxes. */
export function Questions({ wish, onChange, className }: { wish: Wish; onChange: (w: Wish) => void; className?: string }) {
  const t = useTwo();
  return (
    <div className={cn("grid gap-5", className)}>
      <Choices label={t("برای چه می‌خواهید؟", "What is it for?")} options={uses} value={wish.use} onChange={(use) => onChange({ ...wish, use })} className="grid-cols-2" />
      <Choices label={t("چه طعمی؟", "How should it taste?")} options={tastes} short={shortTaste} value={wish.taste} onChange={(taste) => onChange({ ...wish, taste })} className="grid-cols-4" />
      <Choices label={t("چه بافتی؟", "How should it pour?")} options={textures} short={shortTexture} value={wish.texture} onChange={(texture) => onChange({ ...wish, texture })} className="grid-cols-3" />
    </div>
  );
}

const shortTaste: Record<string, Both> = {
  any: { fa: "فرقی ندارد", en: "Any" },
  mild: { fa: "ملایم", en: "Mild" },
  round: { fa: "گرم و متعادل", en: "Rounded" },
  bold: { fa: "تیره و تلخ", en: "Bitter" },
};
const shortTexture: Record<string, Both> = {
  any: { fa: "فرقی ندارد", en: "Any" },
  runny: { fa: "روان", en: "Runny" },
  sets: { fa: "سفت‌شدنی", en: "Spreadable" },
};

/** One question with its answers as boxes. */
function Choices<T extends string>({
  label,
  options,
  short,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly { id: T; label: Both }[];
  /** Shorter words for the boxes, where the question already says the rest. */
  short?: Record<string, Both>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  const lang = useLang();
  return (
    <div role="group" aria-label={label}>
      <p className="font-bold">{label}</p>
      <div className={cn("mt-2 grid gap-2", className)}>
        {options.map((o) => {
          const text = (short?.[o.id] ?? o.label)[lang];
          return (
            <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)} className="choice min-h-12 px-1.5 py-1.5 text-sm leading-snug sm:px-2 sm:text-[0.9375rem]">
              {text.charAt(0).toUpperCase() + text.slice(1)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Reasons({ reasons, className }: { reasons: Reason[]; className?: string }) {
  const t = useTwo();
  return (
    <ul className={cn("grid gap-1.5", className)}>
      {reasons.map((r) => (
        <li key={r.text} className={cn("flex gap-2.5 leading-snug", !r.ok && "opacity-75")}>
          {r.ok ? (
            <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-label={t("می‌خورد", "Fits")} />
          ) : (
            <Minus className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-label={t("نمی‌خورد", "Doesn’t fit")} />
          )}
          {r.text}
        </li>
      ))}
    </ul>
  );
}

/** For listings: a card across the shelf for anyone who can't choose, with the honeys it chooses from. */
export function FinderTile({ jars, className }: { jars: string[]; className?: string }) {
  const t = useTwo();
  return (
    <div className={cn("panel comb relative isolate flex flex-col gap-5 overflow-hidden bg-secondary! p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:px-8 md:py-6", className)}>
      <div className="md:max-w-[18rem]">
        <p className="heading text-d3">{t("نمی‌دانید کدام را بردارید؟", "Not sure which one?")}</p>
        <p className="mt-1 text-pretty text-muted-foreground">{t("بگویید برای چه می‌خواهید تا شیشه‌اش را نشان بدهیم.", "Tell us what it’s for and we’ll point at a jar.")}</p>
        <Button asChild className="mt-4">
          <Link href="/find">
            {t("کدام عسل؟", "Which honey?")}
            <Go />
          </Link>
        </Button>
      </div>
      <span aria-hidden className="flex flex-1 items-end justify-center gap-[1.5%] md:max-w-[26rem]">
        {jars.slice(0, 6).map((src) => (
          <Jar key={src} src={src} sizes="5rem" flies={false} className="min-w-0 flex-1" />
        ))}
      </span>
    </div>
  );
}
