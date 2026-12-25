import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "./lang";

/** A section's title with the short stroke of honey under it, a line of help, and where to see the rest. */
export function SectionHead({
  id,
  title,
  children,
  more,
  center,
  as: H = "h2",
  className,
}: {
  id?: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  more?: { href: string; label: string };
  center?: boolean;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("mb-8 md:mb-10", center ? "text-center" : "flex flex-wrap items-end justify-between gap-x-8 gap-y-3", className)}>
      <div className={center ? "mx-auto max-w-[46rem]" : "max-w-[46rem]"}>
        <H id={id} data-reveal className={cn("text-d2", center ? "underlined-center" : "underlined")}>
          {title}
        </H>
        {children && <div className="mt-4 text-[1.0625rem] text-pretty text-muted-foreground">{children}</div>}
      </div>
      {more && (
        <Link href={more.href} className={cn("group inline-flex items-center gap-2 py-1.5 font-bold text-brand", center && "mt-3")}>
          {more.label}
          <Go />
        </Link>
      )}
    </div>
  );
}

/** Points the way reading goes. Moves a little when what it sits in is reached for. */
export function Go({ className }: { className?: string }) {
  return (
    <ArrowLeft
      aria-hidden
      strokeWidth={2}
      className={cn("size-4.5 transition-transform duration-300 ease-settle ltr:rotate-180 group-hover:-translate-x-1 ltr:group-hover:translate-x-1 group-hover/button:-translate-x-1 ltr:group-hover/button:translate-x-1", className)}
    />
  );
}
