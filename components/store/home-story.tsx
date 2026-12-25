"use client";

import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Link, useTwo } from "./lang";
import { settle, useStill } from "./motion";
import { Photo } from "./photo";

export type Step = { title: string; body: string; image: string; alt: string };

/**
 * A round window onto the hives. Scrolling opens it until it fills the screen, and then walks through
 * the four things that happen between the hive and the jar. The words are ordinary text underneath
 * for anyone who doesn't want the movement.
 */
export function HomeStory({ steps }: { steps: Step[] }) {
  const t = useTwo();
  const still = useStill();
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end end"] });
  // The first stretch opens the window, the rest is shared by the steps.
  const opened = 0.3;
  const open = useTransform(scrollYProgress, [0.06, opened], [0, 1]);
  const side = useTransform(open, [0, 1], [24, 0]);
  const top = useTransform(open, [0, 1], [4, 0]);
  const corner = useTransform(open, [0.6, 1], [2.5, 0]);
  const round = useTransform(open, [0, 0.55, 1], [50, 30, 0]);
  const clip = useMotionTemplate`inset(${top}% ${side}% 0% ${side}% round ${corner}rem ${corner}rem ${round}% ${round}% / ${corner}rem ${corner}rem ${round}% ${round}%)`;
  const words = useTransform(open, [0.72, 1], [0, 1]);
  const shade = useTransform(open, [0.5, 1], [0, 1]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const n = Math.min(steps.length - 1, Math.max(0, Math.floor(((v - opened) / (1 - opened)) * steps.length)));
    if (n !== at) setAt(n);
  });

  const jump = (i: number) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const span = r.height;
    const share = opened + ((i + 0.5) / steps.length) * (1 - opened);
    window.scrollTo({ top: window.scrollY + r.top - innerHeight + share * span, behavior: still ? "auto" : "smooth" });
  };

  return (
    <section aria-labelledby="story" className="relative">
      <div className="shell grid gap-x-16 gap-y-5 pt-[clamp(3rem,7vw,7rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h2 id="story" className="max-w-[15ch] text-d1" data-reveal>
          {t("تفاوت‌ها را قاطی نمی‌کنیم", "We don’t blend the differences out")}
        </h2>
        <div className="max-w-[52ch] lg:pb-3" data-reveal>
          <p className="text-lg text-pretty text-muted-foreground">
            {t(
              "عسل خرداد با عسل مرداد فرق دارد، و کندوی کنار جنگل چیزی می‌دهد که دشت هیچ‌وقت نمی‌دهد. برای همین هر عسل از قاب تا شیشه جدا می‌ماند.",
              "June tastes different from August, and the hives by the wood give you something the meadow never will. So each honey stays separate, from the frame to the jar.",
            )}
          </p>
          <Link href="/our-story" className="textlink mt-3 inline-block py-1.5 text-lg font-medium">
            {t("داستان ما را بخوانید", "Read our story")}
          </Link>
        </div>
      </div>

      <div ref={box} className={cn("mt-10 md:mt-14", !still && "h-[330svh] md:h-[400svh]")}>
        {still ? (
          <ol className="shell grid gap-10 pb-20 md:grid-cols-2">
            {steps.map((s) => (
              <li key={s.title}>
                <div className="relative aspect-3/2 overflow-hidden bowl-shallow">
                  <Photo src={s.image} alt={s.alt} sizes="(min-width: 768px) 50vw, 100vw" />
                </div>
                <h3 className="mt-5 text-d3">{s.title}</h3>
                <p className="mt-1 max-w-[52ch] leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        ) : (
          <motion.div className="sticky top-0 h-svh overflow-hidden text-[#fdf6e8]" style={{ clipPath: clip }}>
            {steps.map((s, i) => (
              <motion.div
                key={s.image}
                aria-hidden={i !== at}
                className="absolute inset-0 bg-night"
                initial={false}
                animate={{ opacity: i <= at ? 1 : 0, scale: i === at ? 1 : i < at ? 1.05 : 1.08 }}
                transition={{ opacity: { duration: 0.8, ease: settle }, scale: { duration: 1.6, ease: settle } }}
              >
                <Photo src={s.image} alt={s.alt} sizes="(min-aspect-ratio: 3/2) 100vw, 150vh" loading={i ? "lazy" : "eager"} />
              </motion.div>
            ))}
            <motion.span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(28_16_10/0.86),rgb(28_16_10/0.42)_38%,transparent_70%)]" style={{ opacity: shade }} />
            <motion.div style={{ opacity: words }} className="shell absolute inset-x-0 bottom-0 pb-[calc(var(--dock-h)+1.75rem)] md:pb-14">
              <h3 className="text-lg opacity-85">{t("از کندو تا خانه", "From hive to home")}</h3>
              <ol className="mt-3 grid gap-x-16 md:mt-5 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                <li className="contents">
                  <div className="grid">
                    {steps.map((s, i) => (
                      <p key={s.title} aria-hidden={i !== at} className={cn("heading col-start-1 row-start-1 self-end text-d1 transition-[opacity,transform] duration-700 ease-settle", i === at ? "opacity-100" : i < at ? "-translate-y-8 opacity-0" : "translate-y-8 opacity-0")}>
                        {s.title}
                      </p>
                    ))}
                  </div>
                  <div className="grid">
                    {steps.map((s, i) => (
                      <p key={s.title} aria-hidden={i !== at} className={cn("col-start-1 row-start-1 max-w-[46ch] self-end text-lg text-pretty transition-opacity duration-500 ease-settle max-md:mt-2 max-md:self-start", i === at ? "opacity-100 delay-200" : "opacity-0")}>
                        {s.body}
                      </p>
                    ))}
                  </div>
                </li>
              </ol>
              <div className="mt-5 flex gap-2 md:mt-8" role="group" aria-label={t("مرحله‌ها", "Steps")}>
                {steps.map((s, i) => (
                  <button key={s.title} type="button" aria-label={s.title} aria-current={i === at ? "step" : undefined} onClick={() => jump(i)} className="group/step flex-1 py-4">
                    <span className="block h-1 overflow-hidden rounded-full bg-[#fdf6e8]/30 transition-colors group-hover/step:bg-[#fdf6e8]/55">
                      <Fill progress={scrollYProgress} from={opened + (i / steps.length) * (1 - opened)} to={opened + ((i + 1) / steps.length) * (1 - opened)} />
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

function Fill({ progress, from, to }: { progress: ReturnType<typeof useScroll>["scrollYProgress"]; from: number; to: number }) {
  const scaleX = useTransform(progress, [from, to], [0, 1]);
  return <motion.span className="block h-full origin-left rounded-full bg-honey rtl:origin-right" style={{ scaleX }} />;
}
