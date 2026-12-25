import { Skeleton } from "@/components/ui/skeleton";
import { Photo } from "./photo";

export function AuthFrame({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="shell grid gap-x-20 gap-y-10 py-10 md:py-16 lg:grid-cols-2 lg:items-center">
      <div className="w-full max-w-md lg:py-10">
        <h1 className="text-d2">{title}</h1>
        <p className="mt-3 mb-8 text-lg text-muted-foreground">{intro}</p>
        {children}
      </div>
      <div className="jar-shape relative hidden min-h-[38rem] self-stretch overflow-hidden bg-ivory lg:block">
        <Photo src="/images/dipper.webp" alt="" sizes="(min-width: 1024px) 40rem, 1px" />
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading form" className="grid gap-5">
      <Skeleton className="h-18 rounded-md" />
      <Skeleton className="h-18 rounded-md" />
      <Skeleton className="h-13 rounded-md" />
    </div>
  );
}
