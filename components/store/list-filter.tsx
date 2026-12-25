"use client";

import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { count } from "@/lib/format";
import { localPath } from "@/lib/i18n";
import { hits, wordsOf } from "@/lib/search";
import { cn } from "@/lib/utils";
import { useLang, useTwo } from "./lang";
import { LiveSearch } from "./live-search";
import { settle } from "./motion";
import { Empty } from "./page-notes";
import { Pills } from "./pills";
import { Segment } from "./segment";
import { ArticleCard, RecipeCard } from "./story-cards";

export type RecipeCardData = Pick<RecipeView, "id" | "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "category" | "categoryName" | "productSlug" | "words">;
export type ArticleCardData = Pick<ArticleView, "id" | "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt" | "category" | "categoryName" | "words">;

/** Search and category for a list of stories. The address bar holds both. */
function useList<T extends { id: string; category: string; categoryName: string; words: string }>(path: string, items: T[], extra: (item: T, params: { get(k: string): string | null }) => boolean = () => true) {
  const lang = useLang();
  const t = useTwo();
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const base = localPath(lang, path);
  const set = (changes: Record<string, string>, mode: "pushState" | "replaceState") => {
    // From the address itself: two quick changes can both come before the next render.
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    window.history[mode](null, "", next.size ? `${base}?${next}` : base);
  };
  const words = wordsOf(q);
  const matches = items.filter((i) => extra(i, params) && (!words.length || hits(words, i.words)));
  const all = [...new Map(items.map((i) => [i.category, i.categoryName]))].sort((a, b) => a[1].localeCompare(b[1], lang));
  return {
    params,
    category,
    q,
    set,
    shown: matches.filter((i) => !category || i.category === category),
    // Counts follow the other filters, so an empty category is visible before it's pressed.
    pills: [{ value: "", label: t("همه", "Everything"), count: matches.length }, ...all.map(([c, name]) => ({ value: c, label: name, count: matches.filter((i) => i.category === c).length }))],
  };
}

const move = { duration: 0.6, ease: settle } as const;

export function RecipeBrowser({ recipes, leadId }: { recipes: RecipeCardData[]; leadId?: string }) {
  const lang = useLang();
  const t = useTwo();
  const list = useList("/recipes", recipes, (r, params) => {
    const limit = Number(params.get("time"));
    return !limit || r.totalMinutes <= limit;
  });
  const times = [
    { value: "", label: t("هرچقدر", "Any"), name: t("هرچقدر طول بکشد", "Any amount of time") },
    { value: "15", label: t("۱۵ دقیقه", "15 min"), name: t("۱۵ دقیقه یا کمتر", "15 minutes or less") },
    { value: "30", label: t("۳۰ دقیقه", "30 min"), name: t("۳۰ دقیقه یا کمتر", "30 minutes or less") },
    { value: "60", label: t("یک ساعت", "1 hour"), name: t("یک ساعت یا کمتر", "An hour or less") },
  ];
  const time = times.some((x) => x.value === list.params.get("time")) ? list.params.get("time")! : "";
  const whole = !list.category && !list.q && !time;
  const lead = whole ? list.shown.find((r) => r.id === leadId) : undefined;
  const shown = lead ? list.shown.filter((r) => r !== lead) : list.shown;
  return (
    <section aria-label={t("همهٔ دستورها", "All recipes")} className="pb-14 md:pb-24">
      <div className="shell flex flex-wrap items-center gap-x-5 gap-y-4 pb-6">
        <p className="heading text-d4">{t("وقت دارم", "I have")}</p>
        <Segment aria-label={t("زمان پخت", "Time to cook")} size="md" value={time} onChange={(v) => list.set({ time: v }, "pushState")} items={times} className="max-sm:order-last max-sm:w-full" />
        <LiveSearch q={list.q} label={t("جست‌وجو در دستورها", "Search recipes")} onSearch={(q) => list.set({ q }, "replaceState")} className="ms-auto w-full rounded-full max-sm:hidden sm:w-64" />
      </div>
      <div className="under-header shell">
        <div className="rounded-full bg-milk/95 p-1.5 shadow-[0_22px_40px_-30px_rgb(51_32_15/0.6)] md:w-fit md:max-w-full">
          <Pills id="recipe-category" label={t("دسته", "Category")} items={list.pills} value={list.category} onChange={(category) => list.set({ category }, "pushState")} className="mx-0! rounded-full px-0! max-lg:rtl:mask-l-from-94% max-lg:ltr:mask-r-from-94%" />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {count(lang, list.shown.length, "دستور", "recipe")}
      </p>
      <div className="shell pt-10 md:pt-14">
        {lead && (
          <div className="mb-14 md:mb-24">
            <RecipeCard recipe={lead} lead headingLevel="h2" sizes="(min-width: 768px) 42rem, 88vw" />
          </div>
        )}
        {list.shown.length ? (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 md:gap-x-12 md:gap-y-16 lg:grid-cols-4 lg:gap-x-10">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((r, i) => (
                <motion.li
                  key={r.id}
                  layout="position"
                  transition={move}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.18 } }}
                  className={cn(i % 2 === 1 && "mt-10 -mb-10 lg:mt-16 lg:-mb-16")}
                >
                  <RecipeCard recipe={r} headingLevel="h2" sizes="(min-width: 1024px) 20rem, 48vw" />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <Empty title={t("دستوری با این‌ها پیدا نشد", "No recipes match that")} action={<Button onClick={() => list.set({ q: "", category: "", time: "" }, "pushState")}>{t("همهٔ دستورها", "Show all recipes")}</Button>}>
            {time
              ? t("کمی بیشتر وقت بدهید یا نوع دیگری از غذا را انتخاب کنید.", "Give it a little more time, or pick another kind of dish.")
              : t("یک مادهٔ غذایی یا کلمهٔ کوتاه‌تری بنویسید.", "Try a single ingredient or a shorter word.")}
          </Empty>
        )}
        <div aria-hidden className="h-10 lg:h-16" />
      </div>
    </section>
  );
}

export function ArticleBrowser({ articles, leadId }: { articles: ArticleCardData[]; leadId?: string }) {
  const lang = useLang();
  const t = useTwo();
  const list = useList("/journal", articles);
  // The lead story already sits above the list, until someone starts filtering.
  const shown = !list.category && !list.q ? list.shown.filter((a) => a.id !== leadId) : list.shown;
  return (
    <section aria-label={t("همهٔ یادداشت‌ها", "All articles")} className="shell pb-14 md:pb-24">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Pills id="journal-category" label={t("موضوع", "Category")} items={list.pills} value={list.category} onChange={(category) => list.set({ category }, "pushState")} className="max-w-[100vw]" />
        <LiveSearch q={list.q} label={t("جست‌وجو در یادداشت‌ها", "Search the journal")} onSearch={(q) => list.set({ q }, "replaceState")} className="w-full rounded-full sm:w-64" />
      </div>
      <p aria-live="polite" className="sr-only">
        {count(lang, shown.length, "یادداشت", "article")}
      </p>
      {shown.length ? (
        <ul className="mt-10 grid gap-x-16 gap-y-12 md:mt-14 md:grid-cols-2 md:gap-y-20">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((a, i) => (
              <motion.li
                key={a.id}
                layout="position"
                transition={move}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                className={cn(i % 2 === 1 && "md:mt-28 md:-mb-28")}
              >
                <ArticleCard article={a} at={i} headingLevel="h2" />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <Empty title={t("یادداشتی با این پیدا نشد", "No articles match that")} action={<Button onClick={() => list.set({ q: "", category: "" }, "pushState")}>{t("همهٔ یادداشت‌ها", "Show all articles")}</Button>}>
          {t("کلمهٔ کوتاه‌تری بنویسید یا موضوع دیگری را ببینید.", "Try a shorter word, or another part of the journal.")}
        </Empty>
      )}
      <div aria-hidden className="md:h-28" />
    </section>
  );
}
