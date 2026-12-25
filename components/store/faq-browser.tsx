"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Faq } from "@/lib/faq";
import { hits, wordsOf } from "@/lib/search";
import { FaqList } from "./faq-list";
import { LiveSearch } from "./live-search";

/** Every question on one page, narrowed down as you type. */
export function FaqBrowser({ groups }: { groups: { title: string; items: Faq[] }[] }) {
  const [q, setQ] = useState("");
  const words = wordsOf(q);
  const found = groups
    .map((g) => ({ ...g, items: words.length ? g.items.filter((f) => hits(words, `${f.q} ${f.a} ${g.title} ${f.also ?? ""}`.toLowerCase())) : g.items }))
    .filter((g) => g.items.length);
  const count = found.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <LiveSearch q={q} label="Search the questions" onSearch={setQ} className="h-13 max-w-xl text-lg" />
      <p aria-live="polite" className="sr-only">
        {words.length > 0 && `${count} found`}
      </p>
      <div className="mt-10 grid gap-12 md:mt-14 md:gap-16">
        {found.map((g) => (
          <section key={g.title} className="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 className="text-d3">{g.title}</h2>
            {/* A short list opens by itself. */}
            <FaqList key={count <= 2 ? "open" : "shut"} items={g.items} open={words.length > 0 && count <= 2} />
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t pt-8">
          <p className="text-lg">{count ? "Didn’t find it?" : `Nothing about “${q}” yet.`}</p>
          <Button asChild variant={count ? "outline" : "default"}>
            <Link href="/contact">Write to us</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
