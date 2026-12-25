import { ChevronLeft } from "lucide-react";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { cn } from "@/lib/utils";
import { Link } from "./lang";
import { Photo } from "./photo";

export async function Crumbs({ trail, current, className }: { trail: { href: string; label: string }[]; current: string; className?: string }) {
  const t = two(await pageLang());
  return (
    <nav aria-label={t("جای این صفحه", "Breadcrumb")} className={cn("text-sm text-muted-foreground", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5">
        {trail.map((l) => (
          <li key={l.href} className="flex items-center gap-x-1.5">
            <Link href={l.href} className="py-1.5 font-semibold underline-offset-4 transition-colors duration-300 hover:text-brand">
              {l.label}
            </Link>
            <ChevronLeft aria-hidden className="size-3.5 opacity-60 ltr:rotate-180" strokeWidth={2} />
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

/** How every page opens: its title with the stroke of honey, a line or two, and sometimes a photo in a card beside them. */
export function PageHeader({
  title,
  children,
  image,
  alt = "",
  position,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  image?: string;
  alt?: string;
  /** Classes for the photo: where it's cropped. */
  position?: string;
  className?: string;
}) {
  return (
    <div className={cn("shell pt-10 pb-8 md:pt-16 md:pb-12", image && "grid items-center gap-x-12 gap-y-7 md:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]", className)}>
      <div>
        <h1 className="rise underlined max-w-[18ch] text-d1">{title}</h1>
        {children && (
          <div className="rise mt-5 max-w-[54ch] text-[1.0625rem] text-pretty text-muted-foreground" style={{ "--i": 1 } as React.CSSProperties}>
            {children}
          </div>
        )}
      </div>
      {image && (
        <div className="panel rise p-2.5 shadow-floating" style={{ "--i": 2 } as React.CSSProperties}>
          <div className="relative aspect-[1.6] overflow-hidden rounded-md bg-secondary md:aspect-[1.9]">
            <Photo src={image} alt={alt} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 44rem, calc(100vw - 3.25rem)" className={position} />
          </div>
        </div>
      )}
    </div>
  );
}
