import { Star } from "lucide-react";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Only ever drawn from approved reviews by people who bought the product. */
export function Stars({ average, count, className }: { average: number; count?: number; className?: string }) {
  return (
    <p className={cn("flex items-center gap-1.5 text-sm text-muted-foreground", className)}>
      <span aria-hidden className="relative inline-flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={cn("size-4 text-gold", n <= Math.round(average) && "fill-gold")} strokeWidth={1.5} />
        ))}
      </span>
      <span className="sr-only">Rated {average.toFixed(1)} out of 5</span>
      {count != null && <span>{plural(count, "review")}</span>}
    </p>
  );
}
