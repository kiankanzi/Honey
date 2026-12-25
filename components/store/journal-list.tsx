"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useStill } from "./motion";
import { useState } from "react";
import type { ArticleView } from "@/lib/data/editorial";
import { longDate, minutes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Link, useLang, useTwo } from "./lang";
import { Photo } from "./photo";

export type ArticleLike = Pick<ArticleView, "id" | "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt" | "categoryName">;

/** Titles set large, like the contents page of a magazine. With a mouse, each one brings its picture along. */
export function JournalList({ articles, headingLevel: Heading = "h3", className }: { articles: ArticleLike[]; headingLevel?: "h2" | "h3"; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  const still = useStill();
  const [over, setOver] = useState<number | null>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { visualDuration: still ? 0 : 0.45, bounce: 0 });
  const y = useSpring(py, { visualDuration: still ? 0 : 0.45, bounce: 0 });

  return (
    <div
      className={cn("relative", className)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        if (over === null) {
          x.jump(e.clientX - box.left);
          y.jump(e.clientY - box.top);
        }
        px.set(e.clientX - box.left);
        py.set(e.clientY - box.top);
      }}
      onPointerLeave={() => setOver(null)}
    >
      <ul>
        {articles.map((a, i) => (
          <li key={a.id} data-reveal onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i)}>
            <Link
              href={`/journal/${a.slug}`}
              className={cn("group grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-x-6 py-5 transition-opacity duration-500 md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-12 md:py-7", over !== null && over !== i && "md:opacity-35")}
            >
              <span className="min-w-0">
                <Heading className="text-d3 md:text-d2">{a.title}</Heading>
                <span className="mt-1.5 block text-[0.9375rem] text-muted-foreground md:hidden">{t(`${minutes(lang, a.readingMinutes)} خواندن`, `${a.readingMinutes} min read`)}</span>
              </span>
              <span className="hidden text-end text-[0.9375rem] leading-relaxed text-muted-foreground md:block">
                <time dateTime={new Date(a.publishedAt).toISOString()} className="block">
                  {longDate(lang, a.publishedAt)}
                </time>
                {t(`${minutes(lang, a.readingMinutes)} خواندن`, `${a.readingMinutes} min read`)}
              </span>
              <span className="pebble-3 relative block aspect-square overflow-hidden bg-muted md:[@media(hover:hover)]:hidden">
                <Photo src={a.cover.src} alt="" sizes="6rem" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-3 max-md:hidden [@media(hover:none)]:hidden" style={{ x, y }}>
        <div className={cn("pebble relative -mt-40 -ml-44 aspect-[1.1] w-88 overflow-hidden bg-muted transition-[opacity,scale] duration-500 ease-settle", over === null ? "scale-90 opacity-0" : "opacity-100")}>
          {articles.map((a, i) => (
            <Photo key={a.id} src={a.cover.src} alt="" sizes="22rem" className={cn("transition-[opacity,scale] duration-600 ease-settle", i === over ? "opacity-100" : "scale-110 opacity-0")} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
