import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminMenu, AdminNav } from "@/components/admin/nav";
import { Logo } from "@/components/store/logo";
import { SignOutButton } from "@/components/store/account-forms";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Shop admin", template: "%s | HIVEN admin" },
  robots: { index: false, follow: false },
};

/** Nothing here is drawn until the account is known to be an administrator. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div role="status" aria-label="Loading admin" className="grid gap-6 p-8">
          <Skeleton className="h-10 max-w-xs rounded-md" />
          <Skeleton className="h-64 rounded-md" />
        </div>
      }
    >
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}

async function Guarded({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="border-e bg-ivory max-lg:hidden">
        <div className="sticky top-0 flex h-svh flex-col overflow-y-auto p-4">
          <Link href="/" className="mb-6 self-start px-3 pt-3" aria-label="HIVEN, back to the shop">
            <Logo className="h-5 w-auto" />
          </Link>
          <AdminNav />
          <div className="mt-auto grid gap-3 px-3 pt-8 text-sm">
            <p className="break-words text-muted-foreground">{user.email}</p>
            <SignOutButton />
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center gap-3 border-b px-5 lg:hidden">
          <AdminMenu />
          <span className="font-medium">Shop admin</span>
          <Link href="/" className="textlink ms-auto text-sm">
            View shop
          </Link>
        </header>
        <main className="mx-auto max-w-[80rem] px-5 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
