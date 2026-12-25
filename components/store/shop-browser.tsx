"use client";

import { useSearchParams } from "next/navigation";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { CardProduct } from "@/lib/card";
import { plural } from "@/lib/format";
import { cutoutFor, scaleColour } from "@/lib/honey";
import { applyFilters, colours, filterKeys, prices, sorts, without, type FilterKey } from "@/lib/shop-filters";
import type { CategoryView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FinderTile } from "./finder";
import { LiveSearch } from "./live-search";
import { Pills } from "./pills";
import { ProductCard } from "./product-card";
import { Segment } from "./segment";

/** The address bar holds the filters, so a view can be shared, bookmarked and gone back to. */
function useFilters() {
  const params = useSearchParams();
  const set = (changes: Partial<Record<FilterKey | "sort", string | null>>, mode: "push" | "replace" = "push") => {
    // From the address itself: two quick changes can both come before the next render.
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const url = next.size ? `/shop?${next}` : "/shop";
    window.history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
  };
  return { params, set };
}

const move = { type: "spring", duration: 0.5, bounce: 0.06 } as const;

/**
 * How the unfiltered shop is laid out: one or two products get a double place and the finder fills
 * what's left, so four columns always end in a straight line.
 */
function plan(count: number) {
  return [
    { wide: 2, tile: 2 },
    { wide: 1, tile: 2 },
    { wide: 1, tile: 1 },
    { wide: 0, tile: 1 },
  ][count % 4];
}

export function ShopBrowser({ products, categories }: { products: CardProduct[]; categories: CategoryView[] }) {
  const { params, set } = useFilters();
  const shown = applyFilters(products, params);
  const active = filterKeys.filter((k) => params.get(k));
  const inSheet = active.filter((k) => k !== "category");
  const clear = () => set({ category: null, colour: null, price: null, stock: null, q: null });
  const whole = !active.length && !params.get("sort") && shown.length > 6;
  const layout = plan(shown.length);
  const jars = products.filter((p) => cutoutFor(p.slug)).sort((a, b) => a.pfund! - b.pfund!).map((p) => cutoutFor(p.slug)!);
  const seasonal = shown.findIndex((p) => p.isSeasonal);
  const wide = whole ? [0, seasonal > 0 ? seasonal : 5].slice(0, layout.wide) : [];

  return (
    <div className="pb-20 md:pb-28">
      <div className="sticky top-(--header-h) z-30 bg-background">
        <div className="shell flex items-center gap-6 py-2.5">
          <Pills
            id="shop-category"
            label="Category"
            value={params.get("category") ?? ""}
            onChange={(category) => set({ category: category || null })}
            items={[{ value: "", label: "Everything", count: products.length }, ...categories.map((c) => ({ value: c.slug, label: c.name, count: c.count }))]}
          />
          <LiveSearch
            q={params.get("q") ?? ""}
            label="Search products"
            onSearch={(q) => set({ q: q || null }, "replace")}
            className="ms-auto w-56 shrink-0 max-lg:hidden xl:w-64"
          />
        </div>
      </div>

      <div className="shell">
        <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-4 border-b pb-5">
          <div className="hidden flex-1 flex-wrap items-center gap-x-8 gap-y-3 lg:flex">
            <ColourBands className="w-76" />
            <PriceChoice />
            <StockChoice id="bar-stock" />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="flex-1 lg:hidden">
                <SlidersHorizontal strokeWidth={1.5} />
                Filter
                {inSheet.length > 0 && <span className="tabular-nums">({inSheet.length})</span>}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" aria-describedby={undefined} className="max-h-[88svh] gap-0 rounded-t-2xl p-0">
              <SheetHeader className="h-16 shrink-0 justify-center px-5">
                <SheetTitle className="text-d4">Filter</SheetTitle>
              </SheetHeader>
              <div className="grid flex-1 gap-7 overflow-y-auto px-5 pt-1 pb-6">
                <LiveSearch q={params.get("q") ?? ""} label="Search products" onSearch={(q) => set({ q: q || null }, "replace")} />
                <div>
                  <p className="mb-2.5 font-medium">How dark</p>
                  <ColourBands />
                </div>
                <div>
                  <p className="mb-2.5 font-medium">Price</p>
                  <PriceChoice />
                </div>
                <StockChoice id="sheet-stock" />
              </div>
              <div className="border-t p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <SheetClose asChild>
                  <Button size="lg" className="w-full">
                    Show {plural(shown.length, "product")}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <Select value={params.get("sort") ?? "popular"} onValueChange={(v) => set({ sort: v === "popular" ? null : v })}>
            <SelectTrigger aria-label="Sort by" className="max-lg:flex-1 lg:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {sorts.map((s) => (
                <SelectItem key={s.id} value={s.id} className="py-2">
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4 mb-6 flex min-h-10 flex-wrap items-center gap-2">
          <p aria-live="polite" className="me-3 text-muted-foreground">
            {plural(shown.length, "product")}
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
                className="inline-flex h-10 items-center gap-2 rounded-full bg-ivory ps-4 pe-3 text-sm transition-colors hover:bg-accent"
              >
                <span className="sr-only">Remove filter</span>
                {chipLabel(key, params.get(key)!, categories)}
                <X className="size-3.5" aria-hidden />
              </motion.button>
            ))}
          </AnimatePresence>
          {active.length > 1 && (
            <button type="button" onClick={clear} className="textlink ms-1 py-1 text-sm">
              Clear all
            </button>
          )}
        </div>

        {shown.length ? (
          <ul className="grid grid-flow-dense gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
            <AnimatePresence initial={false} mode="popLayout">
              {/* A flat list: the exit animation measures each child, and a fragment has no size. */}
              {shown.flatMap((p, i) => [
                whole && i === 4 && (
                  <motion.li key="finder" layout="position" transition={move} exit={{ opacity: 0, transition: { duration: 0.15 } }} className={cn("col-span-full grid", layout.tile === 2 ? "lg:col-span-2" : "lg:col-span-1")}>
                    <FinderTile jars={jars} className="min-h-72" />
                  </motion.li>
                ),
                <motion.li
                  key={p.id}
                  layout="position"
                  transition={move}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className={cn("grid", wide.includes(i) && "col-span-full lg:col-span-2")}
                >
                  <ProductCard
                    product={p}
                    wide={wide.includes(i)}
                    headingLevel="h2"
                    priority={i < 3}
                    sizes={wide.includes(i) ? "(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 21rem, 50vw"}
                  />
                </motion.li>,
              ])}
            </AnimatePresence>
          </ul>
        ) : (
          <NothingLeft
            options={without(products, params).map((o) => ({ ...o, label: chipLabel(o.key, params.get(o.key)!, categories) }))}
            onDrop={(key) => set({ [key]: null })}
            onClear={clear}
          />
        )}
      </div>
    </div>
  );
}

/** The colour scale itself is the filter: press the part you like. */
function ColourBands({ className }: { className?: string }) {
  const { params, set } = useFilters();
  const current = params.get("colour");
  return (
    <div role="group" aria-label="Honey colour" className={cn("relative grid grid-cols-[34fr_51fr_45fr] gap-1", className)}>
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
              i === 0 && "rounded-s-xl",
              i === 2 ? "rounded-e-xl text-cream" : "text-charcoal",
              current && !on && "opacity-45 hover:opacity-80",
              on && "shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--foreground)]",
            )}
            style={{ backgroundImage: `linear-gradient(to right, ${scaleColour(from)}, ${scaleColour((from + to) / 2)}, ${scaleColour(to)})` }}
          >
            {on && <Check className="size-4" strokeWidth={2} aria-hidden />}
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

function PriceChoice() {
  const { params, set } = useFilters();
  return (
    <Segment
      aria-label="Price"
      size="sm"
      value={params.get("price") ?? "any"}
      onChange={(v) => set({ price: v === "any" ? null : v })}
      items={[{ value: "any", label: "Any", name: "Any price" }, ...prices.map((p) => ({ value: p.id, label: p.label }))]}
    />
  );
}

function StockChoice({ id }: { id: string }) {
  const { params, set } = useFilters();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
      <Checkbox id={id} checked={params.get("stock") === "1"} onCheckedChange={(on) => set({ stock: on ? "1" : null })} />
      In stock only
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
  return (
    <div className="flex flex-col items-start gap-4 border-t py-12 md:py-20">
      <h2 className="text-d3">Nothing matches all of that</h2>
      <p className="max-w-[52ch] text-muted-foreground">
        {options.length ? "Take one of these away and there is something to see." : "Colour only applies to honeys, so it hides honeycomb, pollen and gift sets."}
      </p>
      <div className="mt-2 flex flex-wrap gap-2.5">
        {options.map((o) => (
          <Button key={o.key} variant="outline" onClick={() => onDrop(o.key)}>
            <X strokeWidth={1.5} />
            {o.label}
            <span className="text-muted-foreground">shows {o.count}</span>
          </Button>
        ))}
        <Button onClick={onClear}>Clear filters</Button>
      </div>
    </div>
  );
}

function chipLabel(key: string, value: string, categories: CategoryView[]) {
  if (key === "category") return categories.find((c) => c.slug === value)?.name ?? value;
  if (key === "colour") return `${colours.find((c) => c.id === value)?.label ?? value} honey`;
  if (key === "price") return prices.find((c) => c.id === value)?.label ?? value;
  if (key === "stock") return "In stock";
  return `“${value}”`;
}
