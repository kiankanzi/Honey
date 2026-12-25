"use client";

import { ChefHat, Timer, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { minutes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Fold } from "./motion";

type Group = { title?: string; items: string[] };
type Running = { id: number; step: number; label: string; ends: number };

/** Times a step mentions: "Roast for 30 to 35 minutes" is 30, so there's time to look. */
export function timesIn(step: string) {
  const found = [...step.matchAll(/(\d+)(?:\s*(?:to|-|–)\s*\d+)?\s*(minute|min|hour|second)s?\b/gi)].map((m) => {
    const unit = m[2].toLowerCase();
    return Number(m[1]) * (unit === "hour" ? 3600 : unit === "second" ? 1 : 60);
  });
  return [...new Set(found)].filter((s) => s >= 60);
}

const clock = () => Date.now();

const left = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** One step at a time in large type, with timers, for a phone propped up next to the hob. */
export function Cook({ title, steps, ingredients, className }: { title: string; steps: string[]; ingredients: Group[]; className?: string }) {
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
    setTimers((t) => [...t, { id: ends, step: at, label: minutes(Math.round(seconds / 60)), ends }]);
  };

  useEffect(() => {
    if (!timers.length) return;
    const tick = setInterval(() => {
      const t = clock();
      setNow(t);
      for (const x of timers)
        if (x.ends <= t && !rung.current.has(x.id)) {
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
          {timers.length ? "Back to cooking" : "Start cooking"}
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(at + 1);
          if (e.key === "ArrowLeft") go(at - 1);
        }}
        className="on-forest top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-forest p-0 text-base text-cream ring-0 sm:max-w-none"
      >
        <div className="flex items-center gap-4 px-5 pt-4 md:px-8 md:pt-6">
          <DialogTitle className="min-w-0 flex-1 truncate font-sans text-base font-medium">{title}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon-lg" className="-me-2 rounded-full">
              <X strokeWidth={1.5} />
              <span className="sr-only">Stop cooking</span>
            </Button>
          </DialogClose>
        </div>

        <div role="group" aria-label="Steps" className="flex gap-1.5 px-5 pt-2 md:px-8">
          {steps.map((_, i) => (
            <button key={i} type="button" aria-label={`Step ${i + 1}`} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className="group h-9 flex-1">
              <span className={cn("block h-1.5 rounded-full transition-colors duration-300", i <= at ? "bg-gold" : "bg-cream/25 group-hover:bg-cream/45")} />
            </button>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="border-cream/15 px-5 max-lg:order-last max-lg:pb-6 md:px-8 lg:border-e lg:py-8">
            <button type="button" aria-expanded={list} onClick={() => setList(!list)} className="textlink py-2 lg:hidden">
              {list ? "Hide ingredients" : "Show ingredients"}
            </button>
            <h3 className="text-d4 max-lg:hidden">Ingredients</h3>
            <Fold open={list} className="lg:hidden">
              <Ingredients groups={ingredients} />
            </Fold>
            <div className="max-lg:hidden">
              <Ingredients groups={ingredients} />
            </div>
          </div>
          <div aria-live="polite" className="relative flex flex-col justify-center px-5 py-6 md:px-12 lg:px-20">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={at} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.3 }}>
                <p>
                  <span className="mb-3 block text-lg text-muted-foreground">
                    Step {at + 1} of {steps.length}
                  </span>
                  <span className="block max-w-[30ch] font-heading text-[clamp(1.625rem,1rem+2.6vw,3rem)] leading-[1.28] text-pretty">{steps[at]}</span>
                </p>
                <div className="mt-7 flex flex-wrap gap-2.5 empty:hidden">
                  {timesIn(steps[at]).map((s) => (
                    <Button key={s} variant="outline" onClick={() => start(s)}>
                      <Timer strokeWidth={1.5} />
                      Start {minutes(Math.round(s / 60))}
                    </Button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="border-t border-cream/15 px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:px-8">
          <ul className="mb-3 flex flex-wrap gap-2 empty:hidden">
            {timers.map((t) => {
              const over = t.ends <= now;
              return (
                <li key={t.id} className={cn("flex h-11 items-center gap-2 rounded-full ps-4 pe-1 tabular-nums", over ? "bg-gold text-charcoal" : "bg-cream/12")}>
                  <button type="button" onClick={() => go(t.step)} className="flex items-center gap-2">
                    <Timer className="size-4" strokeWidth={1.75} aria-hidden />
                    <span role={over ? "alert" : undefined}>{over ? `${t.label} is up` : left(t.ends - now)}</span>
                    <span className="sr-only">Go to step {t.step + 1}</span>
                  </button>
                  <button type="button" aria-label={over ? "Clear timer" : "Stop timer"} onClick={() => setTimers(timers.filter((x) => x.id !== t.id))} className="grid size-9 place-items-center rounded-full hover:bg-current/10">
                    <X className="size-4" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-3">
            <Button size="lg" variant="outline" disabled={at === 0} onClick={() => go(at - 1)}>
              Back
            </Button>
            <p className="flex-1 text-center text-sm text-muted-foreground max-sm:hidden">{awake && "Your screen stays on while this is open."}</p>
            <Button size="lg" className="max-sm:flex-1 sm:min-w-44" onClick={() => (last ? setOpen(false) : go(at + 1))}>
              {last ? "Done" : "Next step"}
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
