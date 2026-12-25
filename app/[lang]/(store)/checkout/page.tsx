import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { Skeleton } from "@/components/ui/skeleton";
import { currentUser } from "@/lib/auth";
import { getSettings } from "@/lib/data/catalog";
import { isReadOnly, READ_ONLY_MESSAGE } from "@/lib/db";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("ثبت سفارش", "Checkout"), robots: { index: false } };
}

export default async function CheckoutPage() {
  const t = two(await pageLang());
  return (
    <div data-own-bar>
      <div className="shell pt-8 pb-7 md:pt-14 md:pb-9">
        <h1 className="underlined text-d1">{t("ثبت سفارش", "Checkout")}</h1>
      </div>
      <Suspense
        fallback={
          <div role="status" aria-label={t("در حال باز شدن", "Loading checkout")} className="shell grid gap-3 pb-28">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        }
      >
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const [user, settings] = await Promise.all([currentUser(), getSettings()]);
  return (
    <CheckoutForm
      settings={settings}
      readOnly={isReadOnly() ? READ_ONLY_MESSAGE : null}
      defaults={{ signedIn: !!user, email: user?.email, name: user?.name, phone: user?.phone, address: user?.address }}
    />
  );
}
