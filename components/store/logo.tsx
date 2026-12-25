import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The cell of a comb with a drop in it. `level` is how far honey has risen in the tile, for the loading screen. */
export function LogoTile({ className, level, ...props }: React.ComponentProps<"span"> & { level?: boolean }) {
  return (
    <span aria-hidden className={cn("relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[27%] text-[#2a1a06]", level ? "bg-[#ffe7b0]" : "bg-[#fbb41f]", className)} {...props}>
      {level && <span className="absolute inset-0 origin-bottom scale-y-(--level) bg-[#fbb41f] transition-transform duration-500 ease-settle" />}
      <svg viewBox="0 0 24 24" fill="none" className="relative size-[64%]">
        <path d="M12 2.4 20.3 7.2V16.8L12 21.6 3.7 16.8V7.2Z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M12 7.4C13.7 9.7 15.1 11.3 15.1 13.2A3.1 3.1 0 0 1 8.9 13.2C8.9 11.3 10.3 9.7 12 7.4Z" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Logo({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 text-xl leading-none font-[850]", className)}>
      <LogoTile data-logo-tile="" />
      {lang === "fa" ? "هایون" : <span className="tracking-[0.04em]">HIVEN</span>}
    </span>
  );
}
