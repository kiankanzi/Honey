import { number, type Lang } from "@/lib/i18n";

/** The method: numbered circles on one line, each with its card. */
export function Steps({ lang, steps }: { lang: Lang; steps: string[] }) {
  return (
    <ol className="mt-6 grid gap-3 md:gap-4">
      {steps.map((step, i) => (
        <li key={i} data-reveal className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 md:gap-x-5">
          <div aria-hidden className="relative flex justify-center pt-3.5">
            {i < steps.length - 1 && <span className="absolute top-8 h-[calc(100%+1rem)] w-0.5 bg-primary" />}
            <span className="relative grid size-10 place-items-center rounded-full bg-primary font-extrabold shadow-[0_0_0_5px_#ffe9b8]">{number(lang, i + 1)}</span>
          </div>
          <p className="panel p-4 text-[1.0625rem] leading-[1.95] text-pretty md:p-5 ltr:leading-[1.65]">{step}</p>
        </li>
      ))}
    </ol>
  );
}
