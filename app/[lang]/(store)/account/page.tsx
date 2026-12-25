import type { Metadata } from "next";
import { Suspense } from "react";
import { AddressForm, PasswordForm, ProfileForm, SignOutButton } from "@/components/store/account-forms";
import { Thumb } from "@/components/store/checkout-form";
import { Link } from "@/components/store/lang";
import { SavedProducts } from "@/components/store/saved-products";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";
import { toCard } from "@/lib/card";
import { getOrders } from "@/lib/data/account";
import { getCatalog } from "@/lib/data/catalog";
import { count, longDate, orderMoney, orderStatusLabel } from "@/lib/format";
import { two, type Both } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("حساب شما", "Your account"), robots: { index: false } };
}

const sections: { id: string; label: Both }[] = [
  { id: "orders", label: { fa: "سفارش‌ها", en: "Orders" } },
  { id: "saved", label: { fa: "پسندیده‌ها", en: "Saved products" } },
  { id: "details", label: { fa: "مشخصات", en: "Details" } },
  { id: "address", label: { fa: "نشانی", en: "Address" } },
  { id: "password", label: { fa: "رمز", en: "Password" } },
];

export default async function AccountPage() {
  const t = two(await pageLang());
  return (
    <Suspense
      fallback={
        <div role="status" aria-label={t("حساب دارد باز می‌شود", "Loading your account")} className="shell grid gap-6 py-16 md:py-20">
          <Skeleton className="h-16 max-w-sm rounded-2xl" />
          <Skeleton className="h-32 rounded-[2.5rem]" />
          <Skeleton className="h-32 rounded-[2.5rem]" />
        </div>
      }
    >
      <Account />
    </Suspense>
  );
}

async function Account() {
  const lang = await pageLang();
  const t = two(lang);
  const user = await requireUser(lang, "/account");
  const [orders, catalog] = await Promise.all([getOrders(user.id), getCatalog(lang)]);
  return (
    <div className="pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="shell flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h1 className="text-d1">
          <span className="block text-d4 text-muted-foreground">{t("حساب شما", "Your account")}</span>
          <bdi>{user.name}</bdi>
        </h1>
        <div className="flex gap-3 md:pb-3">
          {user.role === "admin" && (
            <Button asChild>
              <Link href="/admin">{t("مدیریت فروشگاه", "Open shop admin")}</Link>
            </Button>
          )}
          <SignOutButton />
        </div>
      </div>

      <nav aria-label={t("بخش‌های حساب", "Account")} className="under-header sticky top-[calc(var(--header-h)+0.25rem)] z-20 mx-auto mt-8 w-fit max-w-full px-3 md:mt-12">
        <ul className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-milk p-1.5 shadow-[0_18px_30px_-22px_rgb(51_32_15/0.6)]">
          {sections.map((s) => (
            <li key={s.id} className="shrink-0">
              <a href={`#${s.id}`} className="flex h-11 items-center rounded-full px-4.5 transition-colors duration-300 hover:bg-wax">
                {s.label[lang]}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section id="orders" title={t("سفارش‌ها", "Orders")}>
        {orders.length ? (
          <ul className="grid gap-3">
            {orders.map((o) => (
              <li key={o.id} className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-7 gap-y-4 rounded-[2.25rem] bg-milk p-5 transition-colors duration-400 hover:bg-wax sm:grid-cols-[auto_minmax(0,1fr)_auto] md:pe-8">
                <div className="flex max-sm:col-span-2">
                  {o.items.slice(0, 3).map((i, n) => (
                    <Thumb key={i.id} slug={i.slug} image={i.image} className={cn("w-18 ring-4 ring-milk transition-shadow duration-400 group-hover:ring-wax", n > 0 && "-ms-4")} />
                  ))}
                </div>
                <div>
                  <Link href={`/account/orders/${o.number}`} className="cover-link text-lg font-semibold tabular-nums">
                    <bdi>{o.number}</bdi>
                  </Link>
                  <p className="text-[0.9375rem] text-muted-foreground">
                    {longDate(lang, o.createdAt)}
                    {t("، ", ", ")}
                    {count(lang, o.items.reduce((n, i) => n + i.qty, 0), "قلم", "item")}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-lg tabular-nums">{orderMoney(lang, o.total, o.currency)}</p>
                  <p className="text-[0.9375rem] text-muted-foreground">{orderStatusLabel[lang][o.status]}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-muted-foreground">
            {t("هنوز سفارشی ندارید. هرچه با این حساب سفارش بدهید اینجا می‌آید. ", "No orders yet. Anything you order while signed in will show up here. ")}
            <Link href="/shop" className="textlink text-foreground">
              {t("رفتن به فروشگاه", "Go to the shop")}
            </Link>
          </p>
        )}
      </Section>
      <section id="saved" aria-labelledby="saved-title" className="shell scroll-mt-40 pt-16 md:pt-28">
        <h2 id="saved-title" className="mb-8 text-d2">
          {t("پسندیده‌ها", "Saved products")}
        </h2>
        <SavedProducts products={catalog.map(toCard)} />
      </section>
      <Section id="details" title={t("مشخصات", "Details")}>
        <ProfileForm name={user.name} phone={user.phone} email={user.email} />
      </Section>
      <Section id="address" title={t("نشانی", "Address")}>
        <AddressForm address={user.address} />
      </Section>
      <Section id="password" title={t("رمز", "Password")}>
        <PasswordForm />
      </Section>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="shell grid scroll-mt-40 gap-x-16 gap-y-6 pt-16 md:pt-28 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <h2 id={`${id}-title`} className="text-d2">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
