import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFoot, AdminMenu, AdminNav } from "@/components/admin/nav";
import { LangSwitch, Link } from "@/components/store/lang";
import { Logo } from "@/components/store/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  const t = two(await pageLang());
  return {
    title: { default: t("مدیریت فروشگاه", "Shop admin"), template: t("%s | مدیریت دسترنج", "%s | Dastranj admin") },
    robots: { index: false, follow: false },
  };
}

/** Nothing here is drawn until the account is known to be an administrator. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const t = two(await pageLang());
  return (
    <Suspense
      fallback={
        <div role="status" aria-label={t("در حال باز شدن", "Loading admin")} className="grid gap-6 p-8">
          <Skeleton className="h-10 max-w-xs" />
          <Skeleton className="h-64" />
        </div>
      }
    >
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}

async function Guarded({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  const user = await requireAdmin(lang);
  const t = two(lang);
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="border-e bg-muted max-lg:hidden">
        <div className="sticky top-0 flex h-svh flex-col overflow-y-auto p-4">
          <Link href="/" className="mb-6 self-start px-4 pt-3 text-3xl" aria-label={t("دسترنج، بازگشت به فروشگاه", "Dastranj, back to the shop")}>
            <Logo lang={lang} />
          </Link>
          <AdminNav />
          <div className="mt-auto">
            <AdminFoot email={user.email} />
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center gap-3 border-b px-5 lg:hidden">
          <AdminMenu email={user.email} />
          <span className="font-medium">{t("مدیریت فروشگاه", "Shop admin")}</span>
          <LangSwitch className="textlink ms-auto text-sm" />
        </header>
        <main className="mx-auto max-w-[84rem] px-5 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
