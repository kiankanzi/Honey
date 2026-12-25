import { Star } from "lucide-react";
import { count as amount } from "@/lib/format";
import { digits, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Only ever drawn from approved reviews by people who bought the product. */
export function Stars({ lang, average, count, className }: { lang: Lang; average: number; count?: number; className?: string }) {
  return (
    <p className={cn("flex items-center gap-1.5 text-sm text-muted-foreground", className)}>
      <span aria-hidden className="relative inline-flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={cn("size-4 text-[#d98f00]", n <= Math.round(average) && "fill-primary")} strokeWidth={1.75} />
        ))}
      </span>
      <span className="sr-only">{lang === "fa" ? `امتیاز ${digits(lang, average.toFixed(1)).replace(".", "٫")} از ۵` : `Rated ${average.toFixed(1)} out of 5`}</span>
      {count != null && <span>{amount(lang, count, "نظر", "review")}</span>}
    </p>
  );
}
