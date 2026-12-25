import { Skeleton } from "@/components/ui/skeleton";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

/** Stands in for the page while it reads the database, so the menu answers at once. */
export default async function AdminLoading() {
  const t = two(await pageLang());
  return (
    <div role="status" aria-label={t("در حال باز شدن", "Loading")} className="grid gap-8">
      <Skeleton className="h-10 w-56 max-w-full rounded-full" />
      <Skeleton className="h-96 rounded-lg" />
    </div>
  );
}
