import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeletons({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={className ?? "grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-6 md:gap-y-14 lg:grid-cols-4"}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="jar-shape aspect-4/5 w-full" />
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
    <div role="status" aria-label="Loading products" className="shell pb-28">
      <Skeleton className="mt-2.5 h-11 max-w-2xl rounded-full" />
      <Skeleton className="mt-5 mb-16 h-11 w-full rounded-md" />
      <CardSkeletons count={8} />
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="shell grid gap-5 py-16">
      <Skeleton className="h-14 w-full max-w-2xl rounded-sm" />
      <Skeleton className="h-6 w-full max-w-xl rounded-sm" />
      <Skeleton className="mt-8 aspect-2/1 w-full rounded-2xl" />
    </div>
  );
}
