"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Faq } from "@/lib/faq";
import { count } from "@/lib/format";
import { fold, hits, wordsOf } from "@/lib/search";
import { FaqList } from "./faq-list";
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
      <div className="relative max-w-3xl">
        <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute start-6 top-1/2 z-1 size-6 -translate-y-1/2 text-muted-foreground" />
        <LiveSearch q={q} label={t("مثلاً شکرک، ارسال، نوزاد", "Try crystals, shipping or babies")} onSearch={setQ} className="h-18 rounded-full border-transparent bg-milk ps-15 pe-7 text-lg shadow-[0_24px_40px_-30px_rgb(51_32_15/0.6)]" />
      </div>
      <p aria-live="polite" className="sr-only">
        {words.length > 0 && t(`${count(lang, n, "پرسش", "question")} پیدا شد`, `${count(lang, n, "", "question")} found`)}
      </p>
      <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-16 md:mt-20 md:gap-24">
        {found.map((g) => (
          <section key={g.title} className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 className="max-w-[10ch] text-d2 lg:sticky lg:top-28 lg:self-start">{g.title}</h2>
            {/* A short list opens by itself. */}
            <FaqList key={n <= 2 ? "open" : "shut"} items={g.items} open={words.length > 0 && n <= 2} />
          </section>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-[3rem_3rem_3rem_7rem] bg-wax px-8 py-8 md:px-14 md:py-11">
          <p className="max-w-[24ch] text-d3 heading">{n ? t("جوابتان اینجا نبود؟", "Didn’t find it?") : t(`هنوز چیزی دربارهٔ «${q}» ننوشته‌ایم.`, `Nothing about “${q}” yet.`)}</p>
          <Button asChild size="lg">
            <Link href="/contact">{t("از ما بپرسید", "Write to us")}</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
