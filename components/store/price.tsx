"use client";

import { useEffect, useState } from "react";
import type Counter from "@/components/reactbits/Counter";
import { number, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useLang } from "./lang";

let Digits: typeof Counter | undefined;
/** Fetches the rolling digits. Until they're here, an amount changes without rolling. */
export const rolling = () => import("@/components/reactbits/Counter").then((x) => (Digits = x.default));

/**
 * Digits roll when the amount changes, so a new size or quantity is noticed. Until the first change
 * it's plain text, because a rolling digit is a dozen elements and a page can hold fifty of them.
 */
export function LivePrice({ toman, className }: { toman: number; className?: string }) {
  const lang = useLang();
  const [first] = useState(toman);
  const [changed, setChanged] = useState(false);
  if (toman !== first && !changed) setChanged(true);
  return (
    <span className={cn("inline-flex items-baseline gap-[0.3em] whitespace-nowrap tabular-nums", className)}>
      {changed && Digits ? <Roll Digits={Digits} lang={lang} from={first} to={toman} /> : <span>{number(lang, toman)}</span>}
      <span className="text-[0.68em] font-normal opacity-80">{lang === "fa" ? "تومان" : "toman"}</span>
    </span>
  );
}

/** Takes the place of the plain digits with the amount they showed, and rolls from there. */
function Roll({ Digits, lang, from, to }: { Digits: typeof Counter; lang: Lang; from: number; to: number }) {
  const [value, setValue] = useState(from);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setValue(to));
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <Digits value={value} locale={lang === "fa" ? "fa-IR" : "en-US"} fontSize="1em" tabular={false} intro={false} bounce={0} duration={0.45} motionBlur={false} />;
}
