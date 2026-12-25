import { gradeFor, scaleGradient, scalePosition } from "@/lib/honey";
import { cn } from "@/lib/utils";

/** A dot in the honey's own colour with the name of its grade. */
export function Grade({ mm, className }: { mm: number; className?: string }) {
  const grade = gradeFor(mm);
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span
        aria-hidden
        className="size-3 shrink-0 rounded-full ring-1 ring-charcoal/15"
        style={{ background: grade.swatch }}
      />
      {grade.name}
    </span>
  );
}

/** The whole colour scale with a marker where this honey sits. */
export function ColourLine({ mm, className }: { mm: number; className?: string }) {
  const grade = gradeFor(mm);
  return (
    <figure
      className={className}
      role="img"
      aria-label={`${grade.name}, ${mm} millimetres on the Pfund colour scale`}
    >
      <div className="relative pt-3">
        <span
          aria-hidden
          className="absolute top-0 size-0 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-foreground"
          style={{ left: `${scalePosition(mm)}%` }}
        />
        <div className="h-3 rounded-full" style={{ background: scaleGradient }} />
      </div>
      <figcaption aria-hidden className="mt-2 flex justify-between text-sm text-muted-foreground">
        <span>Light</span>
        <span className="font-medium text-foreground">
          {grade.name}, {mm} mm
        </span>
        <span>Dark</span>
      </figcaption>
    </figure>
  );
}
