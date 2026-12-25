"use client";

import { number } from "@/lib/i18n";
import { Folding } from "./folding";
import { useLang } from "./lang";
import { Photo } from "./photo";

export type Step = { title: string; body: string; image: string; alt: string };

/** What happens between the hive and the jar, in order. The line between the numbers is drawn as you get there. */
export function HomeSteps({ steps }: { steps: Step[] }) {
  const lang = useLang();
  return (
    <ol className="grid gap-2.5 lg:grid-cols-4 lg:gap-5">
      {steps.map((s, i) => (
        <li key={s.title} data-reveal style={{ "--i": i * 2 } as React.CSSProperties} className="group/step grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 lg:grid-cols-1 lg:grid-rows-[auto_1fr] lg:gap-y-6">
          <div className="relative flex justify-center pt-3 lg:pt-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className="absolute start-1/2 top-8 h-[calc(100%+0.5rem)] w-0.5 -translate-x-1/2 bg-primary max-lg:rtl:translate-x-1/2 lg:top-1/2 lg:h-0.5 lg:w-[calc(100%+1.25rem)] lg:translate-x-0 lg:-translate-y-1/2"
              />
            )}
            <span className="relative grid size-11 place-items-center rounded-full bg-primary text-lg font-extrabold shadow-[0_0_0_6px_#ffe9b8]">{number(lang, i + 1)}</span>
          </div>
          <div className="panel p-3 lg:p-2.5">
            <Folding name={s.title} head={<h3 className="px-1.5 text-base font-bold lg:hidden">{s.title}</h3>}>
              <div className="max-lg:pt-3">
                <span className="relative block aspect-[1.45] overflow-hidden rounded-md">
                  <Photo src={s.image} alt={s.alt} sizes="(min-width: 1024px) 18rem, 72vw" />
                </span>
                <div className="px-1.5 pt-3 pb-2 lg:px-2 lg:pt-4">
                  <h3 className="text-d4 max-lg:hidden">{s.title}</h3>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">{s.body}</p>
                </div>
              </div>
            </Folding>
          </div>
        </li>
      ))}
    </ol>
  );
}
