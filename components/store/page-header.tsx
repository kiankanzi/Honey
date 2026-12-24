import Link from "next/link";
import { cn } from "@/lib/utils";

export function Crumbs({ trail, current }: { trail: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-2">
        {trail.map((t) => (
          <li key={t.href} className="flex items-center gap-x-2">
            <Link href={t.href} className="py-1 transition-colors hover:text-foreground hover:underline">
              {t.label}
            </Link>
            <span aria-hidden>/</span>
          </li>
        ))}
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  );
}

export function PageHeader({
  title,
  children,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("shell pt-10 pb-8 md:pt-16 md:pb-12", className)}>
      <h1 className="max-w-[18ch] text-d2">{title}</h1>
      {children && <div className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4 border-t py-14 md:py-20">
      <h2 className="text-d3">{title}</h2>
      {children && <div className="max-w-[52ch] text-muted-foreground">{children}</div>}
      {action && <div className="mt-2 flex flex-wrap gap-3">{action}</div>}
    </div>
  );
}
