"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui/button";
import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { count } from "@/lib/format";
import { localPath } from "@/lib/i18n";
import { hits, wordsOf } from "@/lib/search";
import { useAddress } from "./address";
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
  const params = useAddress();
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
    <section aria-label={t("همهٔ دستورها", "All recipes")} className="shell pb-10 md:pb-14">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <p className="font-bold max-sm:w-full">{t("وقت دارم", "I have")}</p>
        <Segment aria-label={t("زمان پخت", "Time to cook")} size="md" value={time} onChange={(v) => list.set({ time: v }, "pushState")} items={times} className="max-sm:w-full" />
        <LiveSearch q={list.q} label={t("جست‌وجو در دستورها", "Search recipes")} onSearch={(q) => list.set({ q }, "replaceState")} className="ms-auto max-sm:hidden sm:w-64" />
      </div>
      <div className="under-header mt-3 md:w-fit md:max-w-full">
        <Pills id="recipe-category" label={t("دسته", "Category")} items={list.pills} value={list.category} onChange={(category) => list.set({ category }, "pushState")} />
      </div>
      <p aria-live="polite" className="sr-only">
        {count(lang, list.shown.length, "دستور", "recipe")}
      </p>
      {lead && (
        <div className="mt-4 md:mt-5">
          <RecipeCard recipe={lead} lead headingLevel="h2" sizes="(min-width: 768px) 44rem, calc(100vw - 3.25rem)" />
        </div>
      )}
      {list.shown.length ? (
        <ul className="held mt-2.5 grid gap-2.5 sm:gap-3 sm:grid-cols-2 md:mt-5 md:gap-5 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((r) => (
              <m.li key={r.id} layout="position" transition={move} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
                <RecipeCard recipe={r} row headingLevel="h2" />
              </m.li>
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
    </section>
  );
}

export function ArticleBrowser({ articles, leadId }: { articles: ArticleCardData[]; leadId?: string }) {
  const lang = useLang();
  const t = useTwo();
  const list = useList("/journal", articles);
  const whole = !list.category && !list.q;
  const lead = whole ? list.shown.find((a) => a.id === leadId) : undefined;
  const shown = lead ? list.shown.filter((a) => a !== lead) : list.shown;
  return (
    <section aria-label={t("همهٔ یادداشت‌ها", "All articles")} className="shell pb-10 md:pb-14">
      <div className="under-header flex items-center gap-3 md:static">
        <Pills id="journal-category" label={t("موضوع", "Category")} items={list.pills} value={list.category} onChange={(category) => list.set({ category }, "pushState")} />
        <LiveSearch q={list.q} label={t("جست‌وجو در یادداشت‌ها", "Search the journal")} onSearch={(q) => list.set({ q }, "replaceState")} className="ms-auto max-md:hidden md:w-64" />
      </div>
      <p aria-live="polite" className="sr-only">
        {count(lang, list.shown.length, "یادداشت", "article")}
      </p>
      {lead && (
        <div className="mt-3 md:mt-5">
          <ArticleCard article={lead} lead headingLevel="h2" sizes="(min-width: 768px) 44rem, calc(100vw - 3.25rem)" />
        </div>
      )}
      {list.shown.length ? (
        <ul className="held mt-2.5 grid gap-2.5 sm:gap-3 sm:grid-cols-2 md:mt-5 md:gap-5 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((a) => (
              <m.li key={a.id} layout="position" transition={move} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
                <ArticleCard article={a} row headingLevel="h2" />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <Empty title={t("یادداشتی با این پیدا نشد", "No articles match that")} action={<Button onClick={() => list.set({ q: "", category: "" }, "pushState")}>{t("همهٔ یادداشت‌ها", "Show all articles")}</Button>}>
          {t("کلمهٔ کوتاه‌تری بنویسید یا موضوع دیگری را ببینید.", "Try a shorter word, or another part of the journal.")}
        </Empty>
      )}
    </section>
  );
}
