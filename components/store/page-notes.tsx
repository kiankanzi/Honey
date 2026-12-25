import { cn } from "@/lib/utils";
import { LogoTile } from "./logo";

/** What a page says when there is nothing to show yet, and what to do about it. */
export function Empty({ title, children, action, className }: { title: string; children?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto flex max-w-xl flex-col items-center gap-3 py-14 text-center md:py-24", className)}>
      <LogoTile className="mb-3 size-14" />
      <h2 className="text-d3">{title}</h2>
      {children && <div className="text-[1.0625rem] text-pretty text-muted-foreground">{children}</div>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
