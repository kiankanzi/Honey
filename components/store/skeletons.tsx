import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeletons({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={className ?? "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14"}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-4/5 w-full rounded-sm" />
          <Skeleton className="mt-4 h-6 w-3/4 rounded-sm" />
          <Skeleton className="mt-2.5 h-4 w-full rounded-sm" />
          <Skeleton className="mt-6 h-9 w-full rounded-sm" />
        </div>
      ))}
    </div>
  );
}

export function ShopSkeleton() {
  return (
    <div role="status" aria-label="Loading products" className="shell grid gap-x-12 pb-28 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="hidden gap-4 lg:grid lg:content-start">
        <Skeleton className="h-11 rounded-md" />
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-5 w-4/5 rounded-sm" />
        ))}
      </div>
      <div>
        <Skeleton className="mb-8 h-11 w-full rounded-md sm:ms-auto sm:w-56" />
        <CardSkeletons />
      </div>
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="shell grid gap-5 py-16">
      <Skeleton className="h-14 w-full max-w-2xl rounded-sm" />
      <Skeleton className="h-6 w-full max-w-xl rounded-sm" />
      <Skeleton className="mt-8 aspect-2/1 w-full rounded-sm" />
    </div>
  );
}
