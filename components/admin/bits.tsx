import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function AdminHeader({ title, children, note }: { title: string; children?: React.ReactNode; note?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="text-d3 md:text-[2.125rem]">{title}</h1>
        {note && <p className="mt-1 text-muted-foreground">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
    </div>
  );
}

const tones = {
  wait: "bg-gold/25 text-charcoal",
  go: "bg-forest/12 text-forest",
  off: "bg-charcoal/8 text-olive-ink",
};
export function Tag({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) {
  return <span className={cn("inline-flex h-6 items-center rounded-sm px-2 text-[0.8125rem] font-medium whitespace-nowrap", tones[tone])}>{children}</span>;
}

export const orderTone = (status: string): keyof typeof tones =>
  status === "awaiting_payment" ? "wait" : status === "cancelled" || status === "delivered" ? "off" : "go";

export function SearchBox({ action, q, label, keep }: { action: string; q: string; label: string; keep?: Record<string, string | undefined> }) {
  return (
    <form action={action} role="search" className="flex w-full max-w-sm gap-2">
      {Object.entries(keep ?? {}).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <Input key={q} type="search" name="q" defaultValue={q} aria-label={label} placeholder={label} />
      <Button type="submit" variant="outline">
        Search
      </Button>
    </form>
  );
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm">
      {page > 1 ? (
        <Button asChild variant="outline" size="sm">
          <Link href={href(page - 1)}>Previous</Link>
        </Button>
      ) : (
        <span />
      )}
      <span className="text-muted-foreground tabular-nums">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Button asChild variant="outline" size="sm">
          <Link href={href(page + 1)}>Next</Link>
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border bg-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-4 border-b px-5 py-3.5">
          <h2 className="font-sans text-base font-medium">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const Nothing = ({ children }: { children: React.ReactNode }) => (
  <p className="px-5 py-10 text-center text-muted-foreground">{children}</p>
);

export function AdminSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-6">
      <Skeleton className="h-10 max-w-xs rounded-md" />
      <Skeleton className="h-96 rounded-md" />
    </div>
  );
}

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const pageOf = (v: string | string[] | undefined) => Math.min(9999, Math.max(1, Math.floor(Number(one(v))) || 1));
