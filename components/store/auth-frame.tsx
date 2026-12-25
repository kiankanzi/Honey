import { Skeleton } from "@/components/ui/skeleton";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { Photo } from "./photo";

/** One card: the form on one side, honey on the other. */
export function AuthFrame({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="shell py-6 md:py-12">
      <div className="panel mx-auto grid max-w-5xl p-2.5 shadow-floating! lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="px-3 pt-5 pb-4 sm:px-8 sm:py-10 lg:px-12">
          <h1 className="rise underlined text-d2">{title}</h1>
          <p className="rise mt-4 mb-7 text-pretty text-muted-foreground [--i:1]">{intro}</p>
          {children}
        </div>
        <div className="relative overflow-hidden rounded-md bg-secondary max-lg:hidden">
          <Photo src="/images/honey-ribbon.webp" alt="" loading="eager" sizes="(min-width: 1024px) 30rem, 1px" />
        </div>
      </div>
    </div>
  );
}

export async function FormSkeleton() {
  return (
    <div role="status" aria-label={two(await pageLang())("فرم دارد باز می‌شود", "Loading form")} className="grid gap-5">
      <Skeleton className="h-18 rounded-xl" />
      <Skeleton className="h-18 rounded-xl" />
      <Skeleton className="h-13 rounded-xl" />
    </div>
  );
}
