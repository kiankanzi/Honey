import { DOWN, STROKE, UP, words } from "@/lib/lettering";
import { cn } from "@/lib/utils";

const em = (n: number) => `${n / 1000}em`;

/**
 * A drawn word that fills the width it's given by stretching one stroke, the way Persian lettering
 * does. The height follows the font size. Always read out as plain text.
 */
export function Lettering({ word, className, label = words[word].text, hidden }: { word: keyof typeof words; className?: string; label?: string; hidden?: boolean }) {
  const { left, right } = words[word];
  const part = (side: typeof left | typeof right, name: string) => (
    <svg data-part={name} viewBox={`0 0 ${side.width} ${UP + DOWN}`} style={{ width: em(side.width), height: em(UP + DOWN) }} className="shrink-0 overflow-visible" fill="currentColor" aria-hidden>
      <path d={side.path} />
    </svg>
  );
  return (
    <span data-lettering dir="ltr" role={hidden ? undefined : "img"} aria-label={hidden ? undefined : label} aria-hidden={hidden || undefined} className={cn("flex items-start leading-none", className)}>
      {part(left, "end")}
      {/* The same height as the letters beside it, so all three land on the same pixels. */}
      <svg data-part="stroke" viewBox={`0 0 10 ${UP + DOWN}`} preserveAspectRatio="none" style={{ height: em(UP + DOWN), marginInline: "-0.012em", width: "0.42em" }} className="min-w-[0.2em] flex-1" fill="currentColor" aria-hidden>
        <rect y={UP - STROKE} width="10" height={STROKE} />
      </svg>
      {part(right, "start")}
    </span>
  );
}
