"use client";

import { Check, Minus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tastes, textures, uses, type Reason, type Wish } from "@/lib/finder";
import { cn } from "@/lib/utils";
import type { Both } from "@/lib/i18n";
import { Link, useLang, useTwo } from "./lang";
import { Jar } from "./jar";

/** One sentence with three gaps in it. Persian keeps its verb for the end, so each language has its own. */
export function WishSentence({ wish, onChange, className }: { wish: Wish; onChange: (w: Wish) => void; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  const use = <Gap label={t("برای چه", "What it’s for")} value={wish.use} options={uses} onChange={(use) => onChange({ ...wish, use })} />;
  const taste = <Gap label={t("چه طعمی", "How it tastes")} value={wish.taste} options={tastes} onChange={(taste) => onChange({ ...wish, taste })} />;
  const texture = <Gap label={t("چه بافتی", "How it pours")} value={wish.texture} options={textures} onChange={(texture) => onChange({ ...wish, texture })} />;
  return (
    <p className={cn("heading text-balance", className)}>
      {lang === "fa" ? (
        <>
          عسلی می‌خواهم برای <span className="whitespace-nowrap">{use}،</span> <span className="whitespace-nowrap">{taste}،</span> که {texture}
        </>
      ) : (
        <>
          I&rsquo;d like a honey for {use} that tastes {taste} and {texture}
        </>
      )}
    </p>
  );
}

function Gap<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { id: T; label: Both }[];
  onChange: (id: T) => void;
}) {
  const lang = useLang();
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger
        aria-label={label}
        className="mx-[0.06em] inline-flex h-auto! max-w-full gap-1.5 rounded-full border-0 bg-wax px-[0.5em] py-0 align-baseline font-[inherit] text-[0.94em] leading-[1.4] font-[inherit] whitespace-normal text-bark transition-colors duration-400 hover:bg-honey *:data-[slot=select-value]:inline *:data-[slot=select-value]:text-start [&_svg]:size-[0.55em]! [&_svg]:text-amber-ink [&_svg]:opacity-100"
      >
        <SelectValue>{options.find((o) => o.id === value)?.label[lang]}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={8} className="rounded-3xl p-1.5">
        {options.map((o) => (
          <SelectItem key={o.id} value={o.id} className="min-h-11 rounded-2xl ps-4 pe-10 text-base">
            {o.label[lang]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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

/** For listings: the finder's question laid across the shelf, with the honeys it chooses from. */
export function FinderTile({ jars, className }: { jars: string[]; className?: string }) {
  const t = useTwo();
  return (
    <Link
      href="/find"
      className={cn(
        "on-glaze group relative flex flex-col justify-between gap-4 overflow-hidden rounded-[2.5rem_2.5rem_50%_50%/2.5rem_2.5rem_14%_14%] md:flex-row md:items-center md:rounded-[17%_21%_19%_23%/50%_58%_46%_54%] md:px-[7%] md:py-[4%]",
        className,
      )}
    >
      <span className="block p-7 pb-0 max-md:text-center md:max-w-[20rem] md:p-0 lg:max-w-sm">
        <span className="heading block text-d2 text-balance">{t("نمی‌دانید کدام را بردارید؟", "Not sure which one?")}</span>
        <span className="mt-2 block text-lg text-pretty text-muted-foreground">{t("بگویید برای چه می‌خواهید تا شیشه‌اش را نشان بدهیم.", "Tell us what it’s for and we’ll point at a jar.")}</span>
        <span className="textlink mt-4 inline-block py-1 font-medium">{t("کدام عسل؟", "Which honey?")}</span>
      </span>
      <span aria-hidden className="flex flex-1 items-end justify-center gap-[1%] px-[6%] pb-[13%] md:max-w-[58%] md:p-0">
        {jars.map((src, i) => (
          <span key={src} className="block min-w-0 flex-1 transition-transform duration-700 ease-settle group-hover:-translate-y-2" style={{ transitionDelay: `${i * 45}ms` }}>
            <Jar src={src} sizes="8rem" flies={false} />
          </span>
        ))}
      </span>
    </Link>
  );
}
