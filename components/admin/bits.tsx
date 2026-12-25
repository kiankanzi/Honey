import { Link } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { digits, localPath, number, two, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/* Used by pages and by forms alike, so the parts that speak take the language as a prop. */

export function AdminHeader({ title, children, note }: { title: string; children?: React.ReactNode; note?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-d3 break-words">
          <bdi>{title}</bdi>
        </h1>
        {note && <p className="mt-1 text-muted-foreground">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

const tones = {
  wait: "bg-primary/30 text-foreground",
  go: "bg-secondary-pale text-brand",
  off: "bg-bark/8 text-muted-foreground",
};
export function Tag({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) {
  return <span className={cn("inline-flex h-7 items-center rounded-md px-3 text-[0.8125rem] font-medium whitespace-nowrap", tones[tone])}>{children}</span>;
}

export const orderTone = (status: string): keyof typeof tones =>
  status === "awaiting_payment" ? "wait" : status === "cancelled" || status === "delivered" ? "off" : "go";

export function SearchBox({ lang, action, q, label, keep }: { lang: Lang; action: string; q: string; label: string; keep?: Record<string, string | undefined> }) {
  return (
    <form action={localPath(lang, action)} role="search" className="flex w-full max-w-md gap-2">
      {Object.entries(keep ?? {}).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <Input key={q} type="search" name="q" defaultValue={q} aria-label={label} placeholder={label} className="h-11" />
      <Button type="submit" variant="outline">
        {two(lang)("جست‌وجو", "Search")}
      </Button>
    </form>
  );
}

export function Pager({ lang, page, pages, href }: { lang: Lang; page: number; pages: number; href: (page: number) => string }) {
  const t = two(lang);
  if (pages <= 1) return null;
  return (
    <nav aria-label={t("صفحه‌ها", "Pages")} className="mt-6 flex items-center justify-between gap-4 text-sm">
      {page > 1 ? (
        <Button asChild variant="outline" size="sm">
          <Link href={href(page - 1)}>{t("قبلی", "Previous")}</Link>
        </Button>
      ) : (
        <span />
      )}
      <span className="text-muted-foreground tabular-nums">
        {t(`صفحهٔ ${number(lang, page)} از ${number(lang, pages)}`, `Page ${page} of ${pages}`)}
      </span>
      {page < pages ? (
        <Button asChild variant="outline" size="sm">
          <Link href={href(page + 1)}>{t("بعدی", "Next")}</Link>
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function Panel({ title, note, action, children, className }: { title?: string; note?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-lg border bg-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-4 border-b px-5 py-3.5">
          <div>
            <h2 className="font-sans text-base font-medium">{title}</h2>
            {note && <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>}
          </div>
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

/** An email, phone number or code: read from left to right, placed where the language around it starts. */
export const Latin = ({ children, className }: { children: string; className?: string }) => (
  <bdi dir="ltr" className={className}>
    {children}
  </bdi>
);
export const Phone = ({ lang, children }: { lang: Lang; children: string }) => (
  <a href={`tel:${children}`} className="textlink">
    <Latin>{digits(lang, children)}</Latin>
  </a>
);

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const pageOf = (v: string | string[] | undefined) => Math.min(9999, Math.max(1, Math.floor(Number(one(v))) || 1));
