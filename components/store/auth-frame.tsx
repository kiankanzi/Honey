import { Skeleton } from "@/components/ui/skeleton";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { Photo } from "./photo";

/** The form beside a slow ribbon of honey that comes in from the edge of the page. */
export function AuthFrame({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="shell grid lg:min-h-[max(46rem,calc(100svh-var(--header-h)))] lg:grid-cols-2 lg:items-center">
        <div className="w-full max-w-md py-10 md:py-16 max-lg:mx-auto">
          <h1 className="rise text-d1">{title}</h1>
          <p className="rise mt-3 mb-9 text-lg text-pretty text-muted-foreground [--i:1]">{intro}</p>
          {children}
        </div>
      </div>
      <div className="absolute inset-y-0 end-0 w-[46vw] overflow-hidden rounded-s-[28vw] bg-wax max-lg:hidden lg:top-[calc(var(--header-h)*-1)]">
        <Photo src="/images/honey-ribbon.webp" alt="" loading="eager" sizes="(min-width: 1024px) 46vw, 1px" className="settle-in" />
      </div>
    </div>
  );
}

export async function FormSkeleton() {
  return (
    <div role="status" aria-label={two(await pageLang())("فرم دارد باز می‌شود", "Loading form")} className="grid gap-5">
      <Skeleton className="h-18 rounded-2xl" />
      <Skeleton className="h-18 rounded-2xl" />
      <Skeleton className="h-14 rounded-full" />
    </div>
  );
}
