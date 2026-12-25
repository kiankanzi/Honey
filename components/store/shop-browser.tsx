"use client";

import { Check, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Activity } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { CardProduct } from "@/lib/card";
import { count } from "@/lib/format";
import { cutoutFor, scaleColour } from "@/lib/honey";
import { localPath, number, type Lang } from "@/lib/i18n";
import { applyFilters, colours, filterKeys, prices, sorts, without, type FilterKey } from "@/lib/shop-filters";
import type { CategoryView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAddress } from "./address";
import { FinderTile } from "./finder";
import { useLang, useTwo } from "./lang";
import { LiveSearch } from "./live-search";
import { settle, useShowing } from "./motion";
import { Empty } from "./page-notes";
import { Pills } from "./pills";
import { ProductCard, productGrid } from "./product-card";

/** The address bar holds the filters, so a view can be shared, bookmarked and gone back to. */
function useFilters() {
  const lang = useLang();
  const params = useAddress();
  const set = (changes: Partial<Record<FilterKey | "sort", string | null>>, mode: "push" | "replace" = "push") => {
    // From the address itself: two quick changes can both come before the next render.
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const base = localPath(lang, "/shop");
    window.history[mode === "push" ? "pushState" : "replaceState"](null, "", next.size ? `${base}?${next}` : base);
  };
  return { params, set };
}

const move = { duration: 0.6, ease: settle } as const;

export function ShopBrowser({ products, categories }: { products: CardProduct[]; categories: CategoryView[] }) {
  const lang = useLang();
  const showing = useShowing();
  const t = useTwo();
  const { params, set } = useFilters();
  const shown = applyFilters(products, params);
  const active = filterKeys.filter((k) => params.get(k));
  const inSheet = active.filter((k) => k !== "category");
  const clear = () => set({ category: null, colour: null, price: null, stock: null, q: null });
  const whole = !active.length && !params.get("sort") && shown.length > 6;
  const jars = products.filter((p) => cutoutFor(p.slug)).sort((a, b) => a.pfund! - b.pfund!).map((p) => cutoutFor(p.slug)!);
  const search = t("جست‌وجو در فروشگاه", "Search products");
  const total = count(lang, shown.length, "محصول", "product");

  const filters = (place: string) => (
    <>
      <Filter label={t("چقدر تیره", "How dark")}>
        <ColourBands />
      </Filter>
      <Filter label={t("قیمت به تومان", "Price in toman")}>
        <PriceChoice />
      </Filter>
      <StockChoice id={`${place}-stock`} />
    </>
  );

  return (
    <div className="shell grid grid-cols-[minmax(0,1fr)] items-start gap-x-5 gap-y-3 pb-12 md:pb-20 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      {/* On a wide screen every filter is in one card beside the shelf. */}
      <aside aria-label={t("فیلتر", "Filter")} className="under-header panel p-4 max-lg:hidden">
        <LiveSearch q={params.get("q") ?? ""} label={search} onSearch={(q) => set({ q: q || null }, "replace")} />
        <div role="group" aria-label={t("دسته", "Category")} className="mt-4 grid gap-0.5">
          {[{ slug: "", name: t("همه", "Everything"), count: products.length }, ...categories].map((c) => {
            const on = (params.get("category") ?? "") === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={on}
                onClick={() => set({ category: c.slug || null })}
                className={cn("relative flex h-10 items-center justify-between rounded-[10px] px-3 text-start text-[0.9375rem] transition-colors duration-300", on ? "font-bold" : "hover:bg-muted")}
              >
                {on && <m.span key={showing} layoutId={`shop-side-${showing}`} aria-hidden transition={{ duration: 0.5, ease: settle }} className="absolute inset-0 rounded-[10px] bg-secondary" />}
                <span className="relative">{c.name}</span>
                <span className="relative text-sm text-muted-foreground tabular-nums">{number(lang, c.count)}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 grid gap-4 border-t pt-4">{filters("side")}</div>
      </aside>

      <div className="under-header lg:hidden">
        <Pills
          id="shop-category"
          label={t("دسته", "Category")}
          value={params.get("category") ?? ""}
          onChange={(category) => set({ category: category || null })}
          items={[{ value: "", label: t("همه", "Everything"), count: products.length }, ...categories.map((c) => ({ value: c.slug, label: c.name, count: c.count }))]}
        />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 lg:min-h-12">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="flex-1 lg:hidden">
                <SlidersHorizontal strokeWidth={2} />
                {t("فیلتر", "Filter")}
                {inSheet.length > 0 && <span className="grid size-5.5 place-items-center rounded-full bg-primary text-xs">{number(lang, inSheet.length)}</span>}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              aria-describedby={undefined}
              // Focus lands on the sheet itself: in the search field it would bring the phone's keyboard up over the filters.
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                (event.currentTarget as HTMLElement).focus();
              }}
              className="max-h-[88svh] gap-0 p-0 outline-none"
            >
              <SheetHeader className="h-16 shrink-0 justify-center px-5">
                <SheetTitle className="text-d4">{t("فیلتر", "Filter")}</SheetTitle>
              </SheetHeader>
              <div className="grid flex-1 gap-5 overflow-y-auto px-5 pt-1 pb-6">
                <LiveSearch q={params.get("q") ?? ""} label={search} onSearch={(q) => set({ q: q || null }, "replace")} />
                {filters("sheet")}
              </div>
              <div className="border-t p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <SheetClose asChild>
                  <Button size="lg" className="w-full">
                    {t(`نشان دادن ${total}`, `Show ${total}`)}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <p aria-live="polite" className="text-[0.9375rem] font-semibold text-muted-foreground max-lg:sr-only lg:me-2 lg:ps-1">
            {total}
          </p>
          <AnimatePresence initial={false} mode="popLayout">
            {active.map((key) => (
              <m.button
                layout
                key={key}
                type="button"
                onClick={() => set({ [key]: null })}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: settle }}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-secondary ps-3.5 pe-3 text-[0.9375rem] font-semibold transition-colors hover:bg-accent max-lg:order-last"
              >
                <span className="sr-only">{t("برداشتن فیلتر", "Remove filter")}</span>
                {chipLabel(lang, key, params.get(key)!, categories)}
                <X className="size-4" strokeWidth={2} aria-hidden />
              </m.button>
            ))}
          </AnimatePresence>
          {active.length > 1 && (
            <button type="button" onClick={clear} className="textlink ms-1 py-2 text-[0.9375rem] max-lg:order-last">
              {t("پاک کردن همه", "Clear all")}
            </button>
          )}
          <Select value={params.get("sort") ?? "popular"} onValueChange={(v) => set({ sort: v === "popular" ? null : v })}>
            <SelectTrigger aria-label={t("ترتیب", "Sort by")} className="max-lg:flex-1 lg:ms-auto lg:w-48">
              <SelectValue>{(sorts.find((s) => s.id === params.get("sort")) ?? sorts[0]).label[lang]}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              {sorts.map((s) => (
                <SelectItem key={s.id} value={s.id} className="py-2">
                  {s.label[lang]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {shown.length ? (
          <ul className={cn(productGrid, "mt-3 lg:mt-4")}>
            <AnimatePresence initial={false} mode="popLayout">
              {/* A flat list: the exit animation measures each child, and a fragment has no size. */}
              {shown.flatMap((p, i) => [
                whole && i === 6 && (
                  <m.li key="finder" layout="position" transition={move} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="held col-span-full [--held:17rem]">
                    <FinderTile jars={jars} />
                  </m.li>
                ),
                <m.li
                  key={p.id}
                  layout="position"
                  transition={move}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.18 } }}
                  className={cn("grid [--held:26rem]", i > 1 && "held")}
                >
                  {/* Each card comes alive in a turn of its own. */}
                  <Activity>
                    <ProductCard product={p} headingLevel="h2" priority={i < 2} sizes="(min-width: 1024px) 20rem, 50vw" />
                  </Activity>
                </m.li>,
              ])}
            </AnimatePresence>
          </ul>
        ) : (
          <NothingLeft
            options={without(products, params).map((o) => ({ ...o, label: chipLabel(lang, o.key, params.get(o.key)!, categories) }))}
            onDrop={(key) => set({ [key]: null })}
            onClear={clear}
          />
        )}
      </div>
    </div>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-bold">{label}</p>
      {children}
    </div>
  );
}

/** The colour scale itself is the filter: press the part you like. */
function ColourBands({ className }: { className?: string }) {
  const { params, set } = useFilters();
  const lang = useLang();
  const t = useTwo();
  const current = params.get("colour");
  return (
    <div role="group" aria-label={t("رنگ عسل", "Honey colour")} className={cn("relative grid grid-cols-[34fr_51fr_45fr] gap-1", className)}>
      {colours.map((c, i) => {
        const on = current === c.id;
        const [from, to] = [[0, 0.26], [0.27, 0.65], [0.7, 1]][i];
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={on}
            onClick={() => set({ colour: on ? null : c.id })}
            className={cn(
              "flex h-11 items-center justify-center gap-1 text-sm font-semibold transition-[opacity,box-shadow] duration-300",
              i === 0 && "rounded-s-[12px]",
              i === 2 ? "rounded-e-[12px] text-white" : "text-foreground",
              current && !on && "opacity-45 hover:opacity-80",
              on && "shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--foreground)]",
            )}
            style={{ backgroundImage: `linear-gradient(to ${lang === "fa" ? "left" : "right"}, ${scaleColour(from)}, ${scaleColour((from + to) / 2)}, ${scaleColour(to)})` }}
          >
            {on && <Check className="size-4" strokeWidth={2} aria-hidden />}
            {c.label[lang]}
          </button>
        );
      })}
    </div>
  );
}

function PriceChoice() {
  const lang = useLang();
  const t = useTwo();
  const { params, set } = useFilters();
  const current = params.get("price") ?? "";
  return (
    <div role="group" aria-label={t("قیمت", "Price")} className="grid grid-cols-2 gap-1.5">
      {[{ id: "", label: { fa: "هر قیمتی", en: "Any price" } }, ...prices].map((p) => (
        <button key={p.id} type="button" aria-pressed={current === p.id} onClick={() => set({ price: p.id || null })} className="choice min-h-11 rounded-[10px] px-2 py-1.5 text-[0.8125rem] leading-snug">
          {p.label[lang]}
        </button>
      ))}
    </div>
  );
}

function StockChoice({ id }: { id: string }) {
  const t = useTwo();
  const { params, set } = useFilters();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
      <Checkbox id={id} checked={params.get("stock") === "1"} onCheckedChange={(on) => set({ stock: on ? "1" : null })} />
      {t("فقط موجود", "In stock only")}
    </label>
  );
}

function NothingLeft({
  options,
  onDrop,
  onClear,
}: {
  options: { key: FilterKey; count: number; label: string }[];
  onDrop: (key: FilterKey) => void;
  onClear: () => void;
}) {
  const lang = useLang();
  const t = useTwo();
  return (
    <Empty
      title={t("چیزی با همهٔ این‌ها جور نیست", "Nothing matches all of that")}
      action={
        <>
          {options.map((o) => (
            <Button key={o.key} variant="outline" onClick={() => onDrop(o.key)}>
              <X strokeWidth={1.75} />
              {o.label}
              <span className="text-muted-foreground">{t(`${number(lang, o.count)} مورد`, `shows ${o.count}`)}</span>
            </Button>
          ))}
          <Button onClick={onClear}>{t("پاک کردن فیلترها", "Clear filters")}</Button>
        </>
      }
    >
      {options.length
        ? t("یکی از این‌ها را بردارید تا چیزی پیدا شود.", "Take one of these away and there is something to see.")
        : t("رنگ فقط برای عسل‌هاست و شان عسل، گرده و بسته‌های هدیه را پنهان می‌کند.", "Colour only applies to honeys, so it hides honeycomb, pollen and gift sets.")}
    </Empty>
  );
}

function chipLabel(lang: Lang, key: string, value: string, categories: CategoryView[]) {
  const fa = lang === "fa";
  if (key === "category") return categories.find((c) => c.slug === value)?.name ?? value;
  if (key === "colour") {
    const colour = colours.find((c) => c.id === value)?.label[lang] ?? value;
    return fa ? `عسل ${colour}` : `${colour} honey`;
  }
  if (key === "price") return prices.find((c) => c.id === value)?.label[lang] ?? value;
  if (key === "stock") return fa ? "موجود" : "In stock";
  return fa ? `«${value}»` : `“${value}”`;
}
