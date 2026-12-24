"use client";

import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { CardProduct } from "@/lib/card";
import { plural } from "@/lib/format";
import { scaleGradient } from "@/lib/honey";
import { applyFilters, colours, prices, sorts } from "@/lib/shop-filters";
import type { CategoryView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LiveSearch } from "./live-search";
import { Empty } from "./page-header";
import { ProductCard } from "./product-card";

/** The address bar holds the filters, so a view can be shared, bookmarked and gone back to. */
function useFilters() {
  const params = useSearchParams();
  const set = (changes: Record<string, string | null>, mode: "push" | "replace" = "push") => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const url = next.size ? `/shop?${next}` : "/shop";
    window.history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
  };
  return { params, set };
}

export function ShopBrowser({ products, categories }: { products: CardProduct[]; categories: CategoryView[] }) {
  const { params, set } = useFilters();
  const shown = applyFilters(products, params);
  const active = ["category", "colour", "price", "stock", "q"].filter((k) => params.get(k));
  const clear = () => set({ category: null, colour: null, price: null, stock: null, q: null });
  const category = categories.find((c) => c.slug === params.get("category"));

  return (
    <div className="shell grid gap-x-12 pb-20 md:pb-28 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-28">
          <Filters categories={categories} total={products.length} idPrefix="side" />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center gap-2.5 md:mb-8">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="flex-1 sm:flex-none lg:hidden">
                <SlidersHorizontal strokeWidth={1.5} />
                Filter
                {active.length > 0 && <span className="tabular-nums">({active.length})</span>}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="w-[min(24rem,90vw)] gap-0 p-0">
              <SheetHeader className="h-16 justify-center border-b px-5">
                <SheetTitle className="text-d4">Filter</SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <Filters categories={categories} total={products.length} idPrefix="sheet" />
              </div>
              <div className="border-t p-5">
                <SheetClose asChild>
                  <Button className="w-full">Show {plural(shown.length, "product")}</Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <p aria-live="polite" className="order-last w-full text-muted-foreground lg:order-none lg:w-auto lg:flex-1">
            {plural(shown.length, "product")}
            {category && ` in ${category.name.toLowerCase()}`}
          </p>

          <Select value={params.get("sort") ?? "popular"} onValueChange={(v) => set({ sort: v === "popular" ? null : v })}>
            <SelectTrigger aria-label="Sort by" className="flex-1 sm:w-56 sm:flex-none">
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

        {active.length > 0 && shown.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {active.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => set({ [key]: null })}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-ivory ps-3 pe-2.5 text-sm transition-colors hover:bg-accent"
              >
                <span className="sr-only">Remove filter</span>
                {chipLabel(key, params.get(key)!, categories)}
                <X className="size-3.5" aria-hidden />
              </button>
            ))}
            <button type="button" onClick={clear} className="textlink ms-1 text-sm">
              Clear all
            </button>
          </div>
        )}

        {shown.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14">
            {shown.map((p, i) => (
              <li key={p.id} className="grid">
                <ProductCard product={p} headingLevel="h2" priority={i < 3} sizes="(min-width: 1280px) 21rem, (min-width: 768px) 30vw, 50vw" />
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Nothing matches all of that" action={<Button onClick={clear}>Clear filters</Button>}>
            Try taking one filter away. Colour only applies to honeys, so it hides honeycomb, pollen and gift sets.
          </Empty>
        )}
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

function Filters({ categories, total, idPrefix }: { categories: CategoryView[]; total: number; idPrefix: string }) {
  const { params, set } = useFilters();
  const category = params.get("category") ?? "";
  return (
    <div className="grid gap-8">
      <LiveSearch q={params.get("q") ?? ""} label="Search products" onSearch={(q) => set({ q: q || null }, "replace")} />

      <fieldset>
        <legend className="mb-2 font-medium">Category</legend>
        <ul>
          {[{ slug: "", name: "Everything", count: total }, ...categories].map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => set({ category: c.slug || null })}
                className={cn(
                  "flex w-full items-baseline justify-between py-1.5 text-start text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground max-lg:py-2.5",
                  category === c.slug && "font-medium text-foreground",
                )}
              >
                <span className={cn(category === c.slug && "shadow-[0_2px_0_var(--color-gold)]")}>{c.name}</span>
                <span className="text-sm font-normal text-muted-foreground tabular-nums">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-medium">Honey colour</legend>
        <div aria-hidden className="h-3 rounded-[2px]" style={{ background: scaleGradient }} />
        <div className="mt-2 grid grid-cols-[34fr_51fr_45fr] gap-1">
          {colours.map((c) => {
            const on = params.get("colour") === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => set({ colour: on ? null : c.id })}
                className={cn(
                  "h-9 rounded-sm text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground max-lg:h-11",
                  on && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-medium">Price</legend>
        <RadioGroup value={params.get("price") ?? ""} onValueChange={(v) => set({ price: v || null })} className="gap-0">
          {[{ id: "", label: "Any price" }, ...prices].map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-3 py-1.5 text-[0.9375rem] max-lg:py-2.5">
              <RadioGroupItem value={p.id} />
              {p.label}
            </label>
          ))}
        </RadioGroup>
      </fieldset>

      <label htmlFor={`${idPrefix}-stock`} className="flex cursor-pointer items-center gap-3 text-[0.9375rem]">
        <Checkbox
          id={`${idPrefix}-stock`}
          checked={params.get("stock") === "1"}
          onCheckedChange={(on) => set({ stock: on ? "1" : null })}
        />
        In stock only
      </label>
    </div>
  );
}
