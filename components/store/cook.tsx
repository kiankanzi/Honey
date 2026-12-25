"use client";

import { ChefHat, Timer, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { minutes } from "@/lib/format";
import { digits, latinDigits, number, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useLang, useTwo } from "./lang";
import { Fold, settle } from "./motion";

type Group = { title?: string; items: string[] };
type Running = { id: number; step: number; label: string; ends: number };

const inWords: Record<string, number> = { یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10, پانزده: 15, بیست: 20, سی: 30, چهل: 40 };

/** Times a step mentions: "Roast for 30 to 35 minutes" is 30, so there's time to look. Reads «نیم ساعت» too. */
export function timesIn(step: string) {
  const text = latinDigits(step)
    .replace(/نیم ساعت/g, "30 دقیقه")
    .replace(new RegExp(`(?<![\\u0600-\\u06ff])(${Object.keys(inWords).join("|")})(?= (?:تا |دقیقه|ساعت))`, "g"), (w) => String(inWords[w]))
    .replace(/(\d+) ساعت و (\d+) دقیقه/g, (_, h, m) => `${Number(h) * 60 + Number(m)} دقیقه`)
    .replace(/(\d+) ساعت و نیم/g, (_, h) => `${Number(h) * 60 + 30} دقیقه`);
  const found = [...text.matchAll(/(\d+)(?:\s*(?:to|تا|-|–)\s*\d+)?\s*(?:(minutes?|min|دقیقه)|(hours?|ساعت))(?![a-z])/gi)].map((m) => Number(m[1]) * (m[3] ? 3600 : 60));
  return [...new Set(found)].filter((s) => s >= 60);
}

const clock = () => Date.now();

const left = (lang: Lang, ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return digits(lang, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
};

/** One step at a time in large type, with timers, for a phone propped up next to the hob. */
export function Cook({ title, steps, ingredients, className }: { title: string; steps: string[]; ingredients: Group[]; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [list, setList] = useState(false);
  const [timers, setTimers] = useState<Running[]>([]);
  const [now, setNow] = useState(0);
  const awake = useAwake(open);
  const sound = useRef<AudioContext>(null);
  const rung = useRef(new Set<number>());
  const last = at === steps.length - 1;

  const go = useCallback((to: number) => setAt(Math.min(steps.length - 1, Math.max(0, to))), [steps.length]);

  const start = (seconds: number) => {
    const ends = clock() + seconds * 1000;
    // Browsers only allow sound that begins with a press, so it's set up here.
    sound.current ??= new AudioContext();
    setNow(clock());
    setTimers((all) => [...all, { id: ends, step: at, label: minutes(lang, Math.round(seconds / 60)), ends }]);
  };

  useEffect(() => {
    if (!timers.length) return;
    const tick = setInterval(() => {
      const time = clock();
      setNow(time);
      for (const x of timers)
        if (x.ends <= time && !rung.current.has(x.id)) {
          rung.current.add(x.id);
          ring(sound.current);
        }
    }, 250);
    return () => clearInterval(tick);
  }, [timers]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className={className}>
          <ChefHat strokeWidth={1.5} />
          {timers.length ? t("برگشت به آشپزی", "Back to cooking") : t("بپزیم", "Start cooking")}
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onKeyDown={(e) => {
          // The next step is where the language is heading: left in Persian.
          if (e.key === (lang === "fa" ? "ArrowLeft" : "ArrowRight")) go(at + 1);
          if (e.key === (lang === "fa" ? "ArrowRight" : "ArrowLeft")) go(at - 1);
        }}
        className="on-glaze top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 text-base ring-0 sm:max-w-none"
      >
        <div className="flex items-center gap-4 px-5 pt-4 md:px-8 md:pt-6">
          <DialogTitle className="min-w-0 flex-1 truncate font-sans text-base font-medium">{title}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon-lg" className="-me-2 rounded-full">
              <X strokeWidth={1.5} />
              <span className="sr-only">{t("بستن آشپزی", "Stop cooking")}</span>
            </Button>
          </DialogClose>
        </div>

        <div role="group" aria-label={t("مرحله‌ها", "Steps")} className="flex gap-1.5 px-5 pt-2 md:px-8">
          {steps.map((_, i) => (
            <button key={i} type="button" aria-label={t(`مرحلهٔ ${number(lang, i + 1)}`, `Step ${i + 1}`)} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className="group h-9 flex-1">
              <span className={cn("block h-1.5 rounded-full transition-colors duration-300", i <= at ? "bg-honey" : "bg-cream/25 group-hover:bg-cream/45")} />
            </button>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="px-5 max-lg:order-last max-lg:pb-6 md:px-8 lg:py-8">
            <button type="button" aria-expanded={list} onClick={() => setList(!list)} className="textlink py-2 lg:hidden">
              {list ? t("بستن مواد لازم", "Hide ingredients") : t("دیدن مواد لازم", "Show ingredients")}
            </button>
            <h3 className="text-d4 max-lg:hidden">{t("مواد لازم", "Ingredients")}</h3>
            <Fold open={list} className="lg:hidden">
              <Ingredients groups={ingredients} />
            </Fold>
            <div className="max-lg:hidden">
              <Ingredients groups={ingredients} />
            </div>
          </div>
          <div aria-live="polite" className="relative flex flex-col justify-center px-5 py-6 md:px-12 lg:px-20">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={at} initial={{ opacity: 0, x: lang === "fa" ? -32 : 32 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.5, ease: settle }}>
                <p>
                  <span className="mb-3 block text-lg text-muted-foreground">
                    {t(`مرحلهٔ ${number(lang, at + 1)} از ${number(lang, steps.length)}`, `Step ${at + 1} of ${steps.length}`)}
                  </span>
                  <span className="block max-w-[30ch] heading text-[clamp(1.625rem,1rem+2.6vw,3rem)] leading-[1.5] text-pretty ltr:leading-[1.28]">{steps[at]}</span>
                </p>
                <div className="mt-7 flex flex-wrap gap-2.5 empty:hidden">
                  {timesIn(steps[at]).map((s) => (
                    <Button key={s} variant="outline" onClick={() => start(s)}>
                      <Timer strokeWidth={1.5} />
                      {t(`زمان بگیر، ${minutes(lang, Math.round(s / 60))}`, `Start ${minutes(lang, Math.round(s / 60))}`)}
                    </Button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:px-8">
          <ul className="mb-3 flex flex-wrap gap-2 empty:hidden">
            {timers.map((x) => {
              const over = x.ends <= now;
              return (
                <li key={x.id} className={cn("flex h-11 items-center gap-2 rounded-full ps-4 pe-1 tabular-nums", over ? "bg-honey text-bark" : "bg-cream/12")}>
                  <button type="button" onClick={() => go(x.step)} className="flex items-center gap-2">
                    <Timer className="size-4" strokeWidth={1.75} aria-hidden />
                    <span role={over ? "alert" : undefined}>{over ? t(`${x.label} گذشت`, `${x.label} is up`) : left(lang, x.ends - now)}</span>
                    <span className="sr-only">{t(`برو به مرحلهٔ ${number(lang, x.step + 1)}`, `Go to step ${x.step + 1}`)}</span>
                  </button>
                  <button type="button" aria-label={over ? t("پاک کردن زمان‌سنج", "Clear timer") : t("نگه‌داشتن زمان‌سنج", "Stop timer")} onClick={() => setTimers(timers.filter((o) => o !== x))} className="grid size-9 place-items-center rounded-full hover:bg-current/10">
                    <X className="size-4" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-3">
            <Button size="lg" variant="outline" disabled={at === 0} onClick={() => go(at - 1)}>
              {t("قبلی", "Back")}
            </Button>
            <p className="flex-1 text-center text-sm text-muted-foreground max-sm:hidden">{awake && t("تا این صفحه باز است، نمایشگر خاموش نمی‌شود.", "Your screen stays on while this is open.")}</p>
            <Button size="lg" className="max-sm:flex-1 sm:min-w-44" onClick={() => (last ? setOpen(false) : go(at + 1))}>
              {last ? t("تمام شد", "Done") : t("مرحلهٔ بعد", "Next step")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Ingredients({ groups }: { groups: Group[] }) {
  return groups.map((g, i) => (
    <div key={i} className="mt-4">
      {g.title && <h4 className="mb-1 font-sans text-base font-medium">{g.title}</h4>}
      <ul className="grid gap-1.5 text-muted-foreground">
        {g.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  ));
}

/** Keeps the screen on where the browser can, and says whether it worked. */
function useAwake(on: boolean) {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const ask = () =>
      document.visibilityState === "visible" &&
      navigator.wakeLock.request("screen").then(
        (l) => {
          if (gone) return void l.release();
          lock = l;
          setAwake(true);
        },
        () => {},
      );
    ask();
    // Leaving the tab lets go of it, so ask again on the way back.
    document.addEventListener("visibilitychange", ask);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
      setAwake(false);
    };
  }, [on]);
  return awake;
}

/** Three short notes, and a buzz on phones that have one. */
function ring(audio: AudioContext | null) {
  navigator.vibrate?.([200, 100, 200]);
  if (!audio) return;
  void audio.resume();
  for (let i = 0; i < 3; i++) {
    const at = audio.currentTime + i * 0.35;
    const note = audio.createOscillator();
    const volume = audio.createGain();
    note.frequency.value = 740;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    note.connect(volume).connect(audio.destination);
    note.start(at);
    note.stop(at + 0.3);
  }
}
