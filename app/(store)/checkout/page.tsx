import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { PageHeader } from "@/components/store/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { currentUser } from "@/lib/auth";
import { getSettings } from "@/lib/data/catalog";
import { isReadOnly, READ_ONLY_MESSAGE } from "@/lib/db";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader title="Checkout" className="md:pb-8" />
      <Suspense
        fallback={
          <div role="status" aria-label="Loading checkout" className="shell grid gap-5 pb-28 lg:max-w-3xl lg:mx-0">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-11 rounded-md" />
            ))}
          </div>
        }
      >
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  const [user, settings] = await Promise.all([currentUser(), getSettings()]);
  return (
    <CheckoutForm
      settings={settings}
      readOnly={isReadOnly() ? READ_ONLY_MESSAGE : null}
      defaults={{
        signedIn: !!user,
        email: user?.email,
        name: user?.name,
        phone: user?.phone,
        address: user?.address,
      }}
    />
  );
}
