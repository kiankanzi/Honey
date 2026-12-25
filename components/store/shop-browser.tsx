"use client";

import { useSearchParams } from "next/navigation";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
import { FinderTile } from "./finder";
import { useLang, useTwo } from "./lang";
import { LiveSearch } from "./live-search";
import { settle } from "./motion";
import { Empty } from "./page-notes";
import { Pills } from "./pills";
import { ProductCard } from "./product-card";
import { Segment } from "./segment";

/** The address bar holds the filters, so a view can be shared, bookmarked and gone back to. */
function useFilters() {
  const lang = useLang();
  const params = useSearchParams();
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

  return (
    <div className="pb-12 md:pb-20">
      <div className="under-header shell">
        <div className="flex items-center gap-4 rounded-full bg-milk/95 p-1.5 shadow-[0_22px_40px_-30px_rgb(51_32_15/0.6)]">
          <Pills
            id="shop-category"
            label={t("دسته", "Category")}
            value={params.get("category") ?? ""}
            onChange={(category) => set({ category: category || null })}
            items={[{ value: "", label: t("همه", "Everything"), count: products.length }, ...categories.map((c) => ({ value: c.slug, label: c.name, count: c.count }))]}
            className="mx-0! rounded-full px-0! rtl:mask-l-from-94% ltr:mask-r-from-94%"
          />
          <LiveSearch q={params.get("q") ?? ""} label={search} onSearch={(q) => set({ q: q || null }, "replace")} className="ms-auto h-11 w-52 shrink-0 rounded-full border-0 bg-muted max-lg:hidden xl:w-64" />
        </div>
      </div>

      <div className="shell">
        <div className="mt-6 flex flex-wrap items-center gap-x-9 gap-y-4 md:mt-8">
          <div className="hidden flex-1 flex-wrap items-center gap-x-9 gap-y-4 lg:flex">
            <ColourBands className="w-72" />
            <PriceChoice />
            <StockChoice id="bar-stock" />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="flex-1 lg:hidden">
                <SlidersHorizontal strokeWidth={1.5} />
                {t("فیلتر", "Filter")}
                {inSheet.length > 0 && <span>({number(lang, inSheet.length)})</span>}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" aria-describedby={undefined} className="max-h-[88svh] gap-0 rounded-t-[2rem] p-0">
              <SheetHeader className="h-16 shrink-0 justify-center px-5">
                <SheetTitle className="text-d4">{t("فیلتر", "Filter")}</SheetTitle>
              </SheetHeader>
              <div className="grid flex-1 gap-7 overflow-y-auto px-5 pt-1 pb-6">
                <LiveSearch q={params.get("q") ?? ""} label={search} onSearch={(q) => set({ q: q || null }, "replace")} />
                <div>
                  <p className="mb-2.5 font-medium">{t("چقدر تیره", "How dark")}</p>
                  <ColourBands />
                </div>
                <div>
                  <p className="mb-2.5 font-medium">{t("قیمت به تومان", "Price in toman")}</p>
                  <PriceChoice />
                </div>
                <StockChoice id="sheet-stock" />
              </div>
              <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <SheetClose asChild>
                  <Button size="lg" className="w-full">
                    {t(`نشان دادن ${total}`, `Show ${total}`)}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <Select value={params.get("sort") ?? "popular"} onValueChange={(v) => set({ sort: v === "popular" ? null : v })}>
            <SelectTrigger aria-label={t("ترتیب", "Sort by")} className="max-lg:flex-1 lg:w-52">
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

        <div className="mt-3 mb-4 flex min-h-11 flex-wrap items-center gap-2 md:mb-8">
          <p aria-live="polite" className={cn("me-3 text-muted-foreground", !active.length && "sr-only")}>
            {total}
          </p>
          <AnimatePresence initial={false} mode="popLayout">
            {active.map((key) => (
              <motion.button
                layout
                key={key}
                type="button"
                onClick={() => set({ [key]: null })}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-secondary ps-4.5 pe-3.5 text-[0.9375rem] transition-colors hover:bg-honey"
              >
                <span className="sr-only">{t("برداشتن فیلتر", "Remove filter")}</span>
                {chipLabel(lang, key, params.get(key)!, categories)}
                <X className="size-4" strokeWidth={1.5} aria-hidden />
              </motion.button>
            ))}
          </AnimatePresence>
          {active.length > 1 && (
            <button type="button" onClick={clear} className="textlink ms-1 py-2 text-[0.9375rem]">
              {t("پاک کردن همه", "Clear all")}
            </button>
          )}
        </div>

        {shown.length ? (
          // Every other place sits lower, so the shelves never line up into a grid.
          <ul className="grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:grid-cols-3 lg:gap-x-14">
            <AnimatePresence initial={false} mode="popLayout">
              {/* A flat list: the exit animation measures each child, and a fragment has no size. */}
              {shown.flatMap((p, i) => [
                whole && i === 6 && (
                  <motion.li key="finder" layout="position" transition={move} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="col-span-full mt-10 lg:mt-20">
                    <FinderTile jars={jars} />
                  </motion.li>
                ),
                <motion.li
                  key={p.id}
                  layout="position"
                  transition={move}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.18 } }}
                  className={cn("grid", i % 2 === 1 && "max-lg:mt-10 max-lg:-mb-10", i % 3 === 1 && "lg:mt-20 lg:-mb-20", i % 3 === 2 && "lg:mt-6 lg:-mb-6")}
                >
                  <ProductCard product={p} at={i} headingLevel="h2" priority={i < 3} sizes="(min-width: 1024px) 26rem, 50vw" />
                </motion.li>,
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
        <div aria-hidden className="h-10 lg:h-20" />
      </div>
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
              "flex h-11 items-center justify-center gap-1.5 text-[0.9375rem] font-medium transition-[opacity,box-shadow] duration-200",
              i === 0 && "rounded-s-full",
              i === 2 ? "rounded-e-full text-cream" : "text-bark",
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
  return (
    <Segment
      aria-label={t("قیمت", "Price")}
      size="sm"
      value={params.get("price") ?? "any"}
      onChange={(v) => set({ price: v === "any" ? null : v })}
      items={[{ value: "any", label: t("هر قیمتی", "Any"), name: t("هر قیمتی", "Any price") }, ...prices.map((p) => ({ value: p.id, label: p.label[lang] }))]}
    />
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
              <X strokeWidth={1.5} />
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
