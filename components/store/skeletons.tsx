"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTwo } from "./lang";
import { productGrid } from "./product-card";

export function CardSkeletons({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn(productGrid, className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="panel p-2 md:p-2.5">
          <Skeleton className="aspect-square w-full md:aspect-[1.12]" />
          <div className="px-1 pt-4 pb-2 md:px-2">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-8 h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ArticleSkeleton() {
  const t = useTwo();
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} className="shell grid gap-5 py-14">
      <Skeleton className="h-12 w-full max-w-2xl" />
      <Skeleton className="h-6 w-full max-w-xl" />
      <Skeleton className="mt-6 aspect-2/1 w-full rounded-2xl" />
    </div>
  );
}
