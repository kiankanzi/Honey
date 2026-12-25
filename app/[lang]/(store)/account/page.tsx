import { Heart, KeyRound, MapPin, Package, UserRound, type LucideIcon } from "lucide-react";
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

const sections: { id: string; icon: LucideIcon; label: Both }[] = [
  { id: "orders", icon: Package, label: { fa: "سفارش‌ها", en: "Orders" } },
  { id: "saved", icon: Heart, label: { fa: "پسندیده‌ها", en: "Saved products" } },
  { id: "details", icon: UserRound, label: { fa: "مشخصات", en: "Details" } },
  { id: "address", icon: MapPin, label: { fa: "نشانی", en: "Address" } },
  { id: "password", icon: KeyRound, label: { fa: "رمز", en: "Password" } },
];

export default async function AccountPage() {
  const t = two(await pageLang());
  return (
    <Suspense
      fallback={
        <div role="status" aria-label={t("حساب دارد باز می‌شود", "Loading your account")} className="shell grid gap-3 py-14">
          <Skeleton className="h-16 max-w-sm rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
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
    <div className="shell pt-8 pb-10 md:pt-14 md:pb-16">
      <h1 className="text-d1">
        <span className="block text-lg font-semibold text-muted-foreground">{t("حساب شما", "Your account")}</span>
        <bdi className="underlined">{user.name}</bdi>
      </h1>
      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:mt-9 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-5">
        <aside className="under-header grid gap-3">
          <nav aria-label={t("بخش‌های حساب", "Account")} className="panel p-1.5 lg:p-2">
            <ul className="no-scrollbar flex gap-1 overflow-x-auto lg:grid lg:gap-0.5">
              {sections.map(({ id, label, icon: Icon }) => (
                <li key={id} className="shrink-0">
                  <a href={`#${id}`} className="flex h-11 items-center gap-3 rounded-[10px] px-3.5 font-semibold transition-colors duration-300 hover:bg-accent">
                    <Icon aria-hidden className="size-4.5 text-brand max-lg:hidden" strokeWidth={2} />
                    {label[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex gap-2 max-lg:hidden [&_button]:w-full [&_form]:flex-1">
            {user.role === "admin" && (
              <Button asChild className="flex-1">
                <Link href="/admin">{t("مدیریت", "Shop admin")}</Link>
              </Button>
            )}
            <SignOutButton />
          </div>
        </aside>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:gap-5">
          <Section id="orders" title={t("سفارش‌ها", "Orders")}>
            {orders.length ? (
              <ul className="-my-1">
                {orders.map((o) => (
                  <li key={o.id} className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 py-4 not-last:border-b sm:grid-cols-[8.5rem_minmax(0,1fr)_auto]">
                    <div className="flex max-sm:col-span-2">
                      {o.items.slice(0, 3).map((i, n) => (
                        <Thumb key={i.id} slug={i.slug} image={i.image} className={cn("w-14 ring-2 ring-card", n > 0 && "-ms-3")} />
                      ))}
                    </div>
                    <div>
                      <Link href={`/account/orders/${o.number}`} className="cover-link font-bold tabular-nums underline-offset-4 hover:underline">
                        <bdi>{o.number}</bdi>
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {longDate(lang, o.createdAt)}
                        {t("، ", ", ")}
                        {count(lang, o.items.reduce((n, i) => n + i.qty, 0), "قلم", "item")}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="font-bold tabular-nums">{orderMoney(lang, o.total, o.currency)}</p>
                      <p className="text-sm text-muted-foreground">{orderStatusLabel[lang][o.status]}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">
                {t("هنوز سفارشی ندارید. هرچه با این حساب سفارش بدهید اینجا می‌آید. ", "No orders yet. Anything you order while signed in will show up here. ")}
                <Link href="/shop" className="textlink text-foreground">
                  {t("رفتن به فروشگاه", "Go to the shop")}
                </Link>
              </p>
            )}
          </Section>
          <section id="saved" aria-labelledby="saved-title" className="scroll-mt-40 py-4 lg:scroll-mt-28">
            <h2 id="saved-title" className="mb-4 text-d3">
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
          <div className="grid gap-2 lg:hidden [&_button]:w-full">
            {user.role === "admin" && (
              <Button asChild size="lg">
                <Link href="/admin">{t("مدیریت فروشگاه", "Open shop admin")}</Link>
              </Button>
            )}
            <SignOutButton />
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="panel scroll-mt-40 p-4 md:p-7 lg:scroll-mt-28">
      <h2 id={`${id}-title`} className="mb-4 text-d4">
        {title}
      </h2>
      {children}
    </section>
  );
}
