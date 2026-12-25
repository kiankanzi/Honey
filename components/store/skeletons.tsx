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

export function ShopSkeleton() {
  const t = useTwo();
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} className="shell grid gap-5 pb-20 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <Skeleton className="h-14 rounded-2xl lg:h-[32rem]" />
      <CardSkeletons count={6} />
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

export function ProductSkeleton() {
  const t = useTwo();
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} data-own-bar className="shell grid min-h-[90svh] content-start gap-6 py-10 lg:grid-cols-2 lg:gap-10">
      <Skeleton className="aspect-square w-full rounded-2xl" />
      <div className="grid content-start gap-4">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="mt-4 h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}
