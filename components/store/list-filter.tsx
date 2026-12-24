"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LiveSearch } from "./live-search";
import { Empty } from "./page-header";
import { ArticleRow, RecipeCard } from "./story-cards";

export type RecipeCardData = Pick<
  RecipeView,
  "id" | "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "category"
> & { words: string };
export type ArticleCardData = Pick<
  ArticleView,
  "id" | "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt" | "category"
> & { words: string };

type Item = { id: string; category: string; title: string; excerpt: string; words: string };

/** Search and category for a list of stories. The address bar holds both. */
function useList<T extends Item>(base: string, items: T[], leadId?: string) {
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const set = (changes: Record<string, string>, mode: "pushState" | "replaceState") => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    window.history[mode](null, "", next.size ? `${base}?${next}` : base);
  };
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => {
    // The lead story already sits above the list, until someone starts filtering.
    if (!category && !q) return i.id !== leadId;
    if (category && i.category !== category) return false;
    const hay = `${i.title} ${i.excerpt} ${i.category} ${i.words}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  return { category, q, shown, set, categories: [...new Set(items.map((i) => i.category))].sort() };
}

function Bar({
  list,
  label,
}: {
  list: Pick<ReturnType<typeof useList>, "category" | "q" | "set" | "categories">;
  label: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-between">
      <div role="group" aria-label="Category" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {["", ...list.categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={list.category === c}
            onClick={() => list.set({ category: c }, "pushState")}
            className={cn(
              "h-10 shrink-0 rounded-md px-4 text-[0.9375rem] transition-colors max-md:h-11",
              list.category === c ? "bg-primary text-primary-foreground" : "bg-ivory hover:bg-accent",
            )}
          >
            {c || "All"}
          </button>
        ))}
      </div>
      <LiveSearch q={list.q} label={label} onSearch={(q) => list.set({ q }, "replaceState")} className="md:w-72" />
    </div>
  );
}

function None({ onClear, what }: { onClear: () => void; what: string }) {
  return (
    <div className="mt-10">
      <Empty title={`No ${what} match that`} action={<Button onClick={onClear}>Show all {what}</Button>}>
        Try a single ingredient or a shorter word.
      </Empty>
    </div>
  );
}

export function RecipeBrowser({ recipes, leadId }: { recipes: RecipeCardData[]; leadId?: string }) {
  const list = useList("/recipes", recipes, leadId);
  return (
    <section aria-label="All recipes" className="shell pb-20 md:pb-28">
      <Bar list={list} label="Search recipes" />
      <p aria-live="polite" className="sr-only">
        {plural(list.shown.length, "recipe")}
      </p>
      {list.shown.length ? (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14 lg:grid-cols-3">
          {list.shown.map((r) => (
            <li key={r.id}>
              <RecipeCard recipe={r} headingLevel="h2" sizes="(min-width: 1024px) 28rem, 50vw" />
            </li>
          ))}
        </ul>
      ) : (
        <None
          what="recipes"
          onClear={() => list.set({ q: "", category: "" }, "pushState")}
        />
      )}
    </section>
  );
}

export function ArticleBrowser({ articles, leadId }: { articles: ArticleCardData[]; leadId?: string }) {
  const list = useList("/journal", articles, leadId);
  return (
    <section aria-label="All articles" className="shell pb-20 md:pb-28">
      <Bar list={list} label="Search the journal" />
      <p aria-live="polite" className="sr-only">
        {plural(list.shown.length, "article")}
      </p>
      {list.shown.length ? (
        <ul className="mt-8 divide-y border-y">
          {list.shown.map((a) => (
            <li key={a.id}>
              <ArticleRow article={a} headingLevel="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <None
          what="articles"
          onClear={() => list.set({ q: "", category: "" }, "pushState")}
        />
      )}
    </section>
  );
}
