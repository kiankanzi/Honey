import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AddressForm, PasswordForm, ProfileForm, SignOutButton } from "@/components/store/account-forms";
import { Photo } from "@/components/store/photo";
import { SavedProducts } from "@/components/store/saved-products";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";
import { toCard } from "@/lib/card";
import { getOrders } from "@/lib/data/account";
import { getCatalog } from "@/lib/data/catalog";
import { longDate, moneyExact, orderStatusLabel, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

const sections = [
  { id: "orders", label: "Orders" },
  { id: "saved", label: "Saved products" },
  { id: "details", label: "Details" },
  { id: "address", label: "Address" },
  { id: "password", label: "Password" },
];

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div role="status" aria-label="Loading your account" className="shell grid gap-6 py-16">
          <Skeleton className="h-14 max-w-sm rounded-lg" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      }
    >
      <Account />
    </Suspense>
  );
}

async function Account() {
  const user = await requireUser("/account");
  const [orders, catalog] = await Promise.all([getOrders(user.id), getCatalog()]);
  return (
    <div className="shell pt-10 pb-20 md:pt-16 md:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-d2">Your account</h1>
          <p className="mt-2 text-lg text-muted-foreground">{user.name}</p>
        </div>
        <div className="flex gap-3">
          {user.role === "admin" && (
            <Button asChild>
              <Link href="/admin">Open shop admin</Link>
            </Button>
          )}
          <SignOutButton />
        </div>
      </div>

      <div className="mt-6 grid gap-x-16 md:mt-14 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="Account" className="max-lg:no-scrollbar max-lg:sticky max-lg:top-(--header-h) max-lg:z-20 max-lg:-mx-5 max-lg:mb-8 max-lg:overflow-x-auto max-lg:bg-background max-lg:px-5 max-lg:py-2.5 md:max-lg:-mx-8 md:max-lg:px-8">
          <ul className="flex gap-2 lg:sticky lg:top-28 lg:grid lg:gap-1">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="flex min-h-11 items-center rounded-full bg-ivory px-4 transition-colors hover:bg-accent lg:-ms-4 lg:bg-transparent lg:hover:bg-ivory">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <Section id="orders" title="Orders">
            {orders.length ? (
              <ul className="divide-y border-y">
                {orders.map((o) => (
                  <li key={o.id} className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                    <div className="flex gap-2 max-sm:col-span-2">
                      {o.items.slice(0, 3).map((i) => (
                        <span key={i.id} className="relative aspect-4/5 w-14 overflow-hidden rounded-[8px_8px_16px_16px] bg-ivory">
                          <Photo src={i.image} alt="" sizes="56px" />
                        </span>
                      ))}
                    </div>
                    <div>
                      <Link href={`/account/orders/${o.number}`} className="cover-link font-medium tabular-nums hover:underline">
                        {o.number}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {longDate(o.createdAt)}, {plural(o.items.reduce((n, i) => n + i.qty, 0), "item")}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="tabular-nums">{moneyExact(o.totalCents)}</p>
                      <p className="text-sm text-muted-foreground">{orderStatusLabel[o.status]}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">
                No orders yet. Anything you order while signed in will show up here.{" "}
                <Link href="/shop" className="textlink text-foreground">
                  Go to the shop
                </Link>
              </p>
            )}
          </Section>
          <Section id="saved" title="Saved products">
            <SavedProducts products={catalog.map(toCard)} />
          </Section>
          <Section id="details" title="Details">
            <div className="max-w-2xl">
              <ProfileForm name={user.name} phone={user.phone} email={user.email} />
            </div>
          </Section>
          <Section id="address" title="Address">
            <div className="max-w-2xl">
              <AddressForm address={user.address} />
            </div>
          </Section>
          <Section id="password" title="Password">
            <div className="max-w-2xl">
              <PasswordForm />
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-36 pb-14 lg:scroll-mt-28 md:pb-20">
      <h2 id={`${id}-title`} className="mb-5 text-d3">
        {title}
      </h2>
      {children}
    </section>
  );
}
