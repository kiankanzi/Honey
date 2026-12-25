"use client";

import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LiveSearch } from "./live-search";
import { Empty } from "./page-header";
import { Pills } from "./pills";
import { Segment } from "./segment";
import { ArticleRow, RecipeCard } from "./story-cards";

export type RecipeCardData = Pick<
  RecipeView,
  "id" | "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "category" | "productSlug"
> & { words: string };
export type ArticleCardData = Pick<
  ArticleView,
  "id" | "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt" | "category"
> & { words: string };

type Item = { id: string; category: string; title: string; excerpt: string; words: string };

/** Search and category for a list of stories. The address bar holds both. */
function useList<T extends Item>(base: string, items: T[], extra: (item: T, params: { get(k: string): string | null }) => boolean = () => true) {
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const set = (changes: Record<string, string>, mode: "pushState" | "replaceState") => {
    // From the address itself: two quick changes can both come before the next render.
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    window.history[mode](null, "", next.size ? `${base}?${next}` : base);
  };
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = items.filter((i) => {
    if (!extra(i, params)) return false;
    const hay = `${i.title} ${i.excerpt} ${i.category} ${i.words}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  const all = [...new Set(items.map((i) => i.category))].sort();
  return {
    params,
    category,
    q,
    set,
    shown: matches.filter((i) => !category || i.category === category),
    // Counts follow the other filters, so an empty category is visible before it's pressed.
    pills: [
      { value: "", label: "Everything", count: matches.length },
      ...all.map((c) => ({ value: c, label: c, count: matches.filter((i) => i.category === c).length })),
    ],
  };
}

function None({ onClear, what, children }: { onClear: () => void; what: string; children: React.ReactNode }) {
  return (
    <Empty title={`No ${what} match that`} action={<Button onClick={onClear}>Show all {what}</Button>}>
      {children}
    </Empty>
  );
}

const move = { type: "spring", duration: 0.5, bounce: 0.06 } as const;
const times = [
  { value: "", label: "Any", name: "Any amount of time" },
  { value: "15", label: "15 min", name: "15 minutes or less" },
  { value: "30", label: "30 min", name: "30 minutes or less" },
  { value: "60", label: "1 hour", name: "An hour or less" },
];

export function RecipeBrowser({ recipes, leadId }: { recipes: RecipeCardData[]; leadId?: string }) {
  const list = useList("/recipes", recipes, (r, params) => {
    const limit = Number(params.get("time"));
    return !limit || r.totalMinutes <= limit;
  });
  const time = times.some((t) => t.value === list.params.get("time")) ? list.params.get("time")! : "";
  const whole = !list.category && !list.q && !time;
  const shown = whole ? [...list.shown].sort((a, b) => Number(b.id === leadId) - Number(a.id === leadId)) : list.shown;
  return (
    <section aria-label="All recipes" className="pb-20 md:pb-28">
      <div className="shell flex flex-wrap items-center gap-x-6 gap-y-4 pb-5">
        <p id="time-label" className="text-lg">
          I have
        </p>
        <Segment aria-label="Time to cook" size="md" value={time} onChange={(v) => list.set({ time: v }, "pushState")} items={times} className="-ms-2 max-sm:order-last max-sm:ms-0 max-sm:w-full" />
        <LiveSearch q={list.q} label="Search recipes" onSearch={(q) => list.set({ q }, "replaceState")} className="ms-auto w-full sm:w-64 max-sm:hidden" />
      </div>
      <div className="sticky top-(--header-h) z-30 bg-background py-2.5">
        <div className="shell">
          <Pills id="recipe-category" label="Category" items={list.pills} value={list.category} onChange={(category) => list.set({ category }, "pushState")} />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {plural(shown.length, "recipe")}
      </p>
      <div className="shell pt-5 md:pt-7">
        {shown.length ? (
          <ul className="grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-9 md:gap-x-6 md:gap-y-12 lg:grid-cols-4">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((r) => {
                const lead = whole && r.id === leadId;
                return (
                  <motion.li
                    key={r.id}
                    layout="position"
                    transition={move}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    className={cn(lead && "col-span-2 lg:row-span-2")}
                  >
                    <RecipeCard recipe={r} lead={lead} headingLevel="h2" ratio="aspect-square" sizes={lead ? "(min-width: 1024px) 42rem, 100vw" : "(min-width: 1024px) 21rem, 50vw"} />
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        ) : (
          <None what="recipes" onClear={() => list.set({ q: "", category: "", time: "" }, "pushState")}>
            {time ? "Give it a little more time, or pick another kind of dish." : "Try a single ingredient or a shorter word."}
          </None>
        )}
      </div>
    </section>
  );
}

export function ArticleBrowser({ articles, leadId }: { articles: ArticleCardData[]; leadId?: string }) {
  const list = useList("/journal", articles);
  // The lead story already sits above the list, until someone starts filtering.
  const shown = !list.category && !list.q ? list.shown.filter((a) => a.id !== leadId) : list.shown;
  return (
    <section aria-label="All articles" className="shell pb-20 md:pb-28">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Pills id="journal-category" label="Category" items={list.pills} value={list.category} onChange={(category) => list.set({ category }, "pushState")} className="max-w-[100vw]" />
        <LiveSearch q={list.q} label="Search the journal" onSearch={(q) => list.set({ q }, "replaceState")} className="w-full sm:w-64" />
      </div>
      <p aria-live="polite" className="sr-only">
        {plural(shown.length, "article")}
      </p>
      {shown.length ? (
        <ul className="mt-6 grid gap-x-14 lg:grid-cols-2">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((a) => (
              <motion.li key={a.id} layout="position" transition={move} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="border-t">
                <ArticleRow article={a} headingLevel="h2" />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="mt-8">
          <None what="articles" onClear={() => list.set({ q: "", category: "" }, "pushState")}>
            Try a shorter word, or another part of the journal.
          </None>
        </div>
      )}
    </section>
  );
}
