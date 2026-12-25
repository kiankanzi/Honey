"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CartNote } from "@/lib/actions/cart";
import { subtotalOf } from "@/lib/cart";
import { money } from "@/lib/format";
import { number } from "@/lib/i18n";
import { shippingOptions, type Settings } from "@/lib/settings";
import { CartLines } from "./cart-lines";
import { Suggestion, type Extra } from "./cart-panel";
import { Go } from "./heading";
import { FreeShipping } from "./jar-meter";
import { Link, useLang, useTwo } from "./lang";
import { Empty } from "./page-notes";
import { LivePrice } from "./price";
import { useFreshCart } from "./use-fresh-cart";

export function CartPage({ settings, extras }: { settings: Settings; extras: Extra[] }) {
  const { lines, notes, ready } = useFreshCart();
  const lang = useLang();
  const t = useTwo();
  const title = t("سبد شما", "Your cart");
  if (!ready && !lines.length)
    return (
      <div role="status" aria-label={t("سبد دارد باز می‌شود", "Loading your cart")} className="shell grid gap-3 pt-8 pb-28 md:pt-14">
        <h1 className="underlined mb-6 text-d1">{title}</h1>
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    );
  if (!lines.length)
    return (
      <div className="shell pt-10 pb-10 md:pt-16">
        <h1 className="sr-only">{title}</h1>
        <Notes notes={notes} />
        <Empty
          title={t("سبدتان خالی است", "Nothing in here yet")}
          action={
            <>
              <Button asChild size="lg">
                <Link href="/find">{t("کدام عسل به شما می‌خورد؟", "Find your honey")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/shop">{t("دیدن همهٔ محصولات", "Shop all products")}</Link>
              </Button>
            </>
          }
        >
          {t("اگر نمی‌دانید از کجا شروع کنید، بگویید برای چه می‌خواهید تا یک شیشه نشانتان بدهیم.", "If you don’t know where to start, tell us what it’s for and we’ll point at a jar.")}
        </Empty>
      </div>
    );

  const subtotal = subtotalOf(lines);
  const standard = shippingOptions(settings, subtotal)[0];
  const missing = settings.freeOver - subtotal;
  const total = subtotal + standard.cost;
  return (
    <div className="shell pt-8 pb-10 md:pt-14 md:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-7 md:pb-9">
        <h1 className="underlined text-d1">{title}</h1>
        <Link href="/shop" className="textlink py-1">
          {t("ادامهٔ خرید", "Continue shopping")}
        </Link>
      </div>
      <Notes notes={notes} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-5">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:gap-5">
          <div className="panel px-4 py-1.5 md:px-6">
            <CartLines lines={lines} surface="var(--card)" />
          </div>
          <Suggestion extras={extras} lines={lines} missing={missing} />
        </div>
        <section aria-labelledby="summary" className="under-header panel p-5 shadow-floating! max-lg:static! md:p-6">
          <h2 id="summary" className="text-d4">
            {t("جمع سفارش", "Summary")}
          </h2>
          <FreeShipping subtotal={subtotal} freeOver={settings.freeOver} className="mt-4" />
          <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-2.5">
            <dt className="text-muted-foreground">{t("کالاها", "Subtotal")}</dt>
            <dd className="text-end font-semibold tabular-nums">{money(lang, subtotal)}</dd>
            <dt className="text-muted-foreground">{standard.label[lang]}</dt>
            <dd className="text-end font-semibold tabular-nums">{standard.cost ? money(lang, standard.cost) : t("رایگان", "Free")}</dd>
            <dt className="col-span-2 mt-2 border-t" aria-hidden />
            <dt className="mt-2 self-baseline font-bold">{t("جمع کل", "Total")}</dt>
            <dd className="mt-2 text-end">
              <LivePrice toman={total} className="heading text-2xl" />
            </dd>
          </dl>
          <Button asChild size="lg" className="mt-5 w-full max-lg:hidden">
            <Link href="/checkout">
              {t("ثبت سفارش", "Checkout")}
              <Go />
            </Link>
          </Button>
        </section>
      </div>
      <div className="panel fixed inset-x-3 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-4 py-2 ps-4 pe-2 shadow-floating! lg:hidden">
        <p className="text-sm leading-snug text-muted-foreground">
          {t("جمع کل", "Total")}
          <LivePrice toman={total} className="flex text-lg font-extrabold text-foreground" />
        </p>
        <Button asChild size="lg" className="flex-1 px-4">
          <Link href="/checkout">
            {t("ثبت سفارش", "Checkout")}
            <Go />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function Notes({ notes }: { notes: CartNote[] }) {
  const lang = useLang();
  const t = useTwo();
  if (!notes.length) return null;
  const say = (n: CartNote) => {
    const what = `${n.name[lang]}${t("، ", ", ")}${n.label[lang]}`;
    if (n.kind === "gone") return t(`${what} دیگر موجود نیست و از سبد برداشته شد.`, `${what} is no longer available, so we took it out.`);
    if (n.kind === "fewer") return t(`از ${what} فقط ${number(lang, n.left ?? 0)} تا مانده. تعداد را درست کردیم.`, `Only ${n.left} left of ${what}. We’ve changed the quantity.`);
    return t(`قیمت ${what} عوض شده است.`, `The price of ${what} has changed.`);
  };
  return (
    <ul role="status" className="mb-3 grid gap-1 rounded-2xl border border-edge bg-secondary px-5 py-3.5">
      {notes.map((n) => (
        <li key={`${n.kind}-${n.name.en}-${n.label.en}`}>{say(n)}</li>
      ))}
    </ul>
  );
}
