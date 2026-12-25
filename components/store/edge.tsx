import { cn } from "@/lib/utils";

/* The surface of something thick, standing still or about to move. Each path fills downwards, past its box, so no hairline shows below it. */
const surfaces = {
  swell: "M0 70C170 22 352 8 560 38C772 68 930 116 1150 98C1300 86 1386 48 1440 26V160H0Z",
  lean: "M0 22C230 104 494 124 800 88C1090 54 1262 4 1440 46V160H0Z",
  dome: "M0 112C300 14 1140 14 1440 112V160H0Z",
  bowl: "M0 6C340 118 1100 118 1440 6V160H0Z",
};

/** The line where one section flows into the next. Its colour is the text colour, so set it with text-*.
 *  "bottom" is the next section rising into this one, "top" is this section reaching up into the one before, and "ceiling" is the one before hanging down into this one. */
export function Edge({ shape = "swell", at = "bottom", className }: { shape?: keyof typeof surfaces; at?: "top" | "bottom" | "ceiling"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute inset-x-0 z-10 block h-[clamp(2.75rem,8vw,7.5rem)]", { bottom: "bottom-0 -mb-px", top: "bottom-full -mb-px", ceiling: "top-0 -mt-px rotate-180" }[at], className)}
    >
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="tide block size-full overflow-visible">
        <path d={surfaces[shape]} fill="currentColor" />
      </svg>
    </span>
  );
}
