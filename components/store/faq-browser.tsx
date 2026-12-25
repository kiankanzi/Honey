"use client";

import { MessageCircle, Search } from "lucide-react";
import { Activity, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Faq } from "@/lib/faq";
import { count } from "@/lib/format";
import { number } from "@/lib/i18n";
import { fold, hits, wordsOf } from "@/lib/search";
import { cn } from "@/lib/utils";
import { FaqList } from "./faq-list";
import { Go } from "./heading";
import { Link, useLang, useTwo } from "./lang";
import { LiveSearch } from "./live-search";

/** Every question on one page, narrowed down as you type. */
export function FaqBrowser({ groups }: { groups: { title: string; items: Faq[] }[] }) {
  const lang = useLang();
  const t = useTwo();
  const [q, setQ] = useState("");
  const words = wordsOf(q);
  const found = groups
    .map((g) => ({ ...g, items: words.length ? g.items.filter((f) => hits(words, fold(`${f.q} ${f.a} ${g.title} ${f.also ?? ""}`))) : g.items }))
    .filter((g) => g.items.length);
  const n = found.reduce((sum, g) => sum + g.items.length, 0);
  return (
    <>
      <div className="panel relative mx-auto max-w-2xl p-1.5 shadow-floating!">
        <Search aria-hidden strokeWidth={2} className="pointer-events-none absolute start-5.5 top-1/2 z-1 size-5 -translate-y-1/2 text-brand" />
        <LiveSearch q={q} label={t("مثلاً شکرک، ارسال، نوزاد", "Try crystals, shipping or babies")} onSearch={setQ} className="h-13 border-transparent bg-transparent ps-12 text-[1.0625rem]" />
      </div>
      <p aria-live="polite" className="sr-only">
        {words.length > 0 && t(`${count(lang, n, "پرسش", "question")} پیدا شد`, `${count(lang, n, "", "question")} found`)}
      </p>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-8 md:mt-12 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label={t("موضوع‌ها", "Topics")} className="under-header panel p-2 max-lg:hidden">
          <ul className="grid gap-0.5">
            {found.map((g) => (
              <li key={g.title}>
                <a href={`#${anchor(groups, g.title)}`} className="flex items-center justify-between rounded-[10px] px-3 py-2 font-semibold transition-colors duration-300 hover:bg-accent">
                  {g.title}
                  <span className="text-sm font-normal text-muted-foreground">{number(lang, g.items.length)}</span>
                </a>
              </li>
            ))}
            <li>
              <Link href="/contact" className="mt-1 flex items-center gap-2 rounded-[10px] px-3 py-2 font-semibold text-brand transition-colors duration-300 hover:bg-accent">
                <MessageCircle aria-hidden className="size-4.5" strokeWidth={2} />
                {t("از ما بپرسید", "Write to us")}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:gap-10">
          {found.map((g, i) => (
            <Activity key={g.title}>
              <section id={anchor(groups, g.title)} aria-labelledby={`${anchor(groups, g.title)}-title`} className={cn("scroll-mt-28", i > 0 && "later")}>
                <h2 id={`${anchor(groups, g.title)}-title`} className="mb-3 text-d3">
                  {g.title}
                </h2>
                {/* A short list opens by itself. */}
                <FaqList key={n <= 2 ? "open" : "shut"} items={g.items} open={words.length > 0 && n <= 2} />
              </section>
            </Activity>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-2xl bg-primary p-5 md:p-7">
            <p className="heading max-w-[28ch] text-d4">{n ? t("جوابتان اینجا نبود؟", "Didn’t find it?") : t(`هنوز چیزی دربارهٔ «${q}» ننوشته‌ایم.`, `Nothing about “${q}” yet.`)}</p>
            <Button asChild variant="outline" size="lg" className="max-sm:w-full">
              <Link href="/contact">
                {t("از ما بپرسید", "Write to us")}
                <Go />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

/** A heading's address on the page. The same for a group whether or not the list is narrowed. */
const anchor = (groups: { title: string }[], title: string) => `topic-${groups.findIndex((g) => g.title === title) + 1}`;
