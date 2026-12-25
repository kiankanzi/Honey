import { cn } from "@/lib/utils";

/** What a page says when there is nothing to show yet, and what to do about it. */
export function Empty({ title, children, action, className }: { title: string; children?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto flex max-w-xl flex-col items-center gap-3 py-14 text-center md:py-24", className)}>
      <span aria-hidden className="mb-3 block size-14 rotate-45 rounded-[14%_50%_50%_50%] bg-honey" />
      <h2 className="text-d3">{title}</h2>
      {children && <div className="text-lg text-pretty text-muted-foreground">{children}</div>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
