"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTwo } from "./lang";

export function CardSkeletons({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={className ?? "grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:grid-cols-3 lg:gap-x-14"}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={i % 3 === 1 ? "lg:mt-20" : undefined}>
          <Skeleton className={`aspect-square w-full ${i % 2 ? "pebble-2" : "pebble"}`} />
          <Skeleton className="mx-auto mt-6 h-6 w-1/2 rounded-full" />
          <Skeleton className="mx-auto mt-3 h-4 w-3/4 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ShopSkeleton() {
  const t = useTwo();
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} className="shell pb-28">
      <Skeleton className="h-14 rounded-full" />
      <Skeleton className="mt-5 mb-16 h-11 w-full rounded-full" />
      <CardSkeletons count={6} />
    </div>
  );
}

export function ArticleSkeleton() {
  const t = useTwo();
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} className="shell grid gap-5 py-16">
      <Skeleton className="h-14 w-full max-w-2xl rounded-full" />
      <Skeleton className="h-6 w-full max-w-xl rounded-full" />
      <Skeleton className="mt-8 aspect-2/1 w-full rounded-[2.75rem]" />
    </div>
  );
}

export function ProductSkeleton() {
  const t = useTwo();
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} data-own-bar className="shell grid min-h-[90svh] gap-10 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
      <div className="grid gap-5">
        <Skeleton className="h-16 w-3/4 rounded-full" />
        <Skeleton className="h-6 w-full rounded-full" />
        <Skeleton className="h-6 w-2/3 rounded-full" />
        <Skeleton className="mt-6 h-14 w-full max-w-md rounded-full max-lg:hidden" />
      </div>
      <Skeleton className="pebble mx-auto aspect-square w-full max-w-[24rem] lg:max-w-[36rem]" />
    </div>
  );
}
