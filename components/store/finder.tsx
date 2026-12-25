"use client";

import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { rank, tastes, textures, uses, type FinderHoney, type Reason, type Wish } from "@/lib/finder";
import { cutoutFor, roomFor, roomProps, shortName } from "@/lib/honey";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { firstSize, Sizes } from "./purchase";

/** One sentence with three gaps in it. */
export function WishSentence({ wish, onChange, className }: { wish: Wish; onChange: (w: Wish) => void; className?: string }) {
  return (
    <p className={cn("font-heading text-balance", className)}>
      I&rsquo;d like a honey for{" "}
      <Gap label="What it’s for" value={wish.use} options={uses} onChange={(use) => onChange({ ...wish, use })} /> that tastes{" "}
      <Gap label="How it tastes" value={wish.taste} options={tastes} onChange={(taste) => onChange({ ...wish, taste })} /> and{" "}
      <Gap label="How it pours" value={wish.texture} options={textures} onChange={(texture) => onChange({ ...wish, texture })} />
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
  options: readonly { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger
        aria-label={label}
        className="inline-flex h-auto! max-w-full rounded-md border-0 bg-transparent bg-[linear-gradient(var(--color-gold),var(--color-gold))] bg-[length:100%_2px] bg-[position:0_86%] bg-no-repeat px-0 pt-0 pb-0 leading-[1.2] align-baseline font-heading text-[1em] whitespace-normal text-forest hover:bg-gold/15 *:data-[slot=select-value]:inline *:data-[slot=select-value]:text-start [&_svg]:size-5! [&_svg]:text-gold-ink"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={6} className="rounded-lg">
        {options.map((o) => (
          <SelectItem key={o.id} value={o.id} className="min-h-11 pe-10 text-base">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Reasons({ reasons, className }: { reasons: Reason[]; className?: string }) {
  return (
    <ul className={cn("grid gap-1.5", className)}>
      {reasons.map((r) => (
        <li key={r.text} className={cn("flex gap-2.5 leading-snug", !r.ok && "opacity-75")}>
          {r.ok ? (
            <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-label="Fits" />
          ) : (
            <Minus className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-label="Doesn’t fit" />
          )}
          {r.text}
        </li>
      ))}
    </ul>
  );
}

const glide = { type: "spring", duration: 0.6, bounce: 0.08 } as const;

/**
 * The best match stands in its own light with the reasons beside it, the next ones wait on the right.
 * When the sentence changes, the jars change places, so you can see what your answer did.
 */
export function FinderResults({ honeys, wish, show = 3 }: { honeys: FinderHoney[]; wish: Wish; show?: number }) {
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState<string | null>(null);
  const [carried, carry] = useCarried();
  const ranked = useMemo(() => rank(honeys, wish), [honeys, wish]);
  const [best, ...rest] = ranked;
  if (!best) return null;
  const { card } = best.honey;
  const open = (slug: string) => {
    setOpened(slug);
    carry();
  };
  const picture = (slug: string, sizes: string, main: boolean) => (
    <motion.div layoutId={`match-${slug}`} transition={glide} className={main ? "w-full" : "w-13"}>
      <Carried slug={slug} active={carried && opened === slug}>
        <Jar src={cutoutFor(slug)!} sizes={sizes} flies={main} />
      </Carried>
    </motion.div>
  );
  const variantId = chosen[card.id] ?? firstSize(card);

  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] xl:gap-x-16">
      <p role="status" className="sr-only">
        Best match: {card.name}
      </p>
      <article
        data-product
        {...roomProps(roomFor(card))}
        className="room room-shift room-light jar-shape relative grid overflow-hidden [--light-x:24%] sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      >
        <div className="flex items-end justify-center px-8 pt-8 pb-5 sm:items-center sm:py-12 sm:ps-10 sm:pe-2">
          <div className="w-[46vw] max-w-72 sm:w-full">{picture(card.slug, "(min-width: 640px) 18rem, 46vw", true)}</div>
        </div>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35, delay: 0.08 } }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            className="flex flex-col justify-center p-6 pb-8 sm:p-10 sm:ps-6"
          >
            <h3 className="text-d2">
              <ProductLink slug={card.slug} onCarry={() => open(card.slug)} className="decoration-1 underline-offset-4 hover:underline">
                {shortName(card.name)}
              </ProductLink>
            </h3>
            {card.tasting && <p className="mt-2 text-lg text-muted-foreground">{card.tasting}</p>}
            <Reasons reasons={best.reasons} className="mt-5" />
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {card.variants.length > 1 && (
                <Sizes product={card} value={variantId} size="md" onChange={(v) => setChosen({ ...chosen, [card.id]: v })} />
              )}
              <AddButton product={card} variantId={variantId} label="Add" price className="h-12 min-w-36 px-5" />
            </div>
          </motion.div>
        </AnimatePresence>
      </article>

      <div>
        <h3 className="font-sans text-base font-medium text-muted-foreground">Next best</h3>
        <ol className="mt-1 divide-y">
          <AnimatePresence initial={false} mode="popLayout">
            {rest.slice(0, show).map(({ honey, reasons }, i) => {
              const why = reasons.find((r) => !r.ok) ?? reasons[0];
              return (
                <motion.li
                  layout="position"
                  key={honey.card.id}
                  transition={glide}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  className={cn(i > 1 && show < 4 && "max-lg:hidden")}
                >
                  <ProductLink slug={honey.card.slug} onCarry={() => open(honey.card.slug)} className="group flex items-center gap-5 py-4">
                    <span
                      {...roomProps(roomFor(honey.card))}
                      className="room room-light flex h-21 w-18 shrink-0 items-end justify-center rounded-[10px_10px_20px_20px] pb-2.5"
                    >
                      {picture(honey.card.slug, "4rem", false)}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-heading text-d4 decoration-1 underline-offset-4 group-hover:underline">
                        {shortName(honey.card.name)}
                      </span>
                      <span className="mt-1 block text-[0.9375rem] leading-snug text-pretty text-muted-foreground">{why?.text}</span>
                      <span className="mt-1 block text-[0.9375rem] tabular-nums">
                        {honey.card.inStock ? `From ${money(honey.card.fromCents)}` : "Sold out for now"}
                      </span>
                    </span>
                  </ProductLink>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      </div>
    </div>
  );
}

/** For listings: the finder's question as one tile, with the honeys it chooses from. */
export function FinderTile({ jars, className }: { jars: string[]; className?: string }) {
  return (
    <Link href="/find" className={cn("on-forest jar-shape group relative flex flex-col justify-between gap-6 overflow-hidden", className)}>
      <span className="block p-6 pb-0 md:p-8 md:pb-0">
        <span className="block font-heading text-d2 text-balance">Not sure which one?</span>
        <span className="mt-2 block max-w-[32ch] text-lg leading-snug text-pretty text-muted-foreground">Tell us what it&rsquo;s for and we&rsquo;ll point at a jar.</span>
      </span>
      <span aria-hidden className="flex items-end justify-center gap-[1%] px-[4%] pb-[7%]">
        {jars.map((src, i) => (
          <span key={src} className="block min-w-0 flex-1 transition-transform duration-400 ease-settle group-hover:-translate-y-2" style={{ transitionDelay: `${i * 35}ms` }}>
            <Jar src={src} sizes="8rem" flies={false} />
          </span>
        ))}
      </span>
    </Link>
  );
}
