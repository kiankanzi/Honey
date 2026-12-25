"use client";

import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CartNote } from "@/lib/actions/cart";
import { subtotalOf, type CartLine } from "@/lib/cart";
import { money } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { shippingOptions, type Settings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { CartLines } from "./cart-lines";
import { Suggestion, type Extra } from "./cart-panel";
import { Edge } from "./edge";
import { Jar } from "./jar";
import { FreeShipping } from "./jar-meter";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Empty } from "./page-notes";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { useFreshCart } from "./use-fresh-cart";

const SHOWN = 7;

/** What's in the cart, standing in a row on the table. One of each jar, as many as you're taking. */
function Table({ lines }: { lines: CartLine[] }) {
  const all = lines.flatMap((l) => Array.from({ length: l.qty }, (_, i) => ({ ...l, key: `${l.variantId}-${i}` })));
  const things = all.slice(0, SHOWN);
  return (
    <ul aria-hidden className="flex items-end justify-center">
      <AnimatePresence initial={false} mode="popLayout">
        {things.map((l) => (
          <Thing key={l.key} line={l} narrow={things.length > 4} />
        ))}
      </AnimatePresence>
      {all.length > SHOWN && <Rest n={all.length - SHOWN} />}
    </ul>
  );
}
function Thing({ line, narrow, ref }: { line: CartLine; narrow: boolean; ref?: React.Ref<HTMLLIElement> }) {
  const cutout = cutoutFor(line.slug);
  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, transition: { duration: 0.25 } }}
      transition={{ duration: 0.7, ease: settle }}
      className={cn("-mx-[1%] max-w-52 min-w-0", narrow ? "w-[19%]" : "w-[30%]")}
    >
      {cutout ? (
        <Jar src={cutout} sizes="13rem" eager flies={false} />
      ) : (
        <span className="pebble-2 relative mx-[8%] mb-[4%] block aspect-square overflow-hidden bg-milk">
          <Photo src={line.image} alt="" sizes="13rem" loading="eager" />
        </span>
      )}
    </motion.li>
  );
}
function Rest({ n }: { n: number }) {
  const lang = useLang();
  return <li className="ms-3 mb-[4%] grid size-14 shrink-0 place-items-center rounded-full bg-milk heading text-lg">{lang === "fa" ? `${number(lang, n)}+` : `+${n}`}</li>;
}

export function CartPage({ settings, extras }: { settings: Settings; extras: Extra[] }) {
  const { lines, notes, ready } = useFreshCart();
  const lang = useLang();
  const t = useTwo();
  const title = t("سبد شما", "Your cart");
  if (!ready && !lines.length)
    return (
      <div role="status" aria-label={t("سبد دارد باز می‌شود", "Loading your cart")} className="shell grid gap-6 pt-10 pb-28 md:pt-20">
        <h1 className="text-d1">{title}</h1>
        <Skeleton className="h-36 rounded-[2.5rem]" />
        <Skeleton className="h-36 rounded-[2.5rem]" />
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
    <>
      <section className="room relative mt-[calc(var(--header-h)*-1)] overflow-hidden bg-[radial-gradient(ellipse_50%_70%_at_50%_70%,var(--glow),transparent)] pt-(--header-h) [--glow:#fbe6ab] [--wall:#f0c566]">
        <div className="shell pt-6 text-center md:pt-10">
          <h1 className="text-d1">{title}</h1>
          <div className="relative mx-auto mt-6 max-w-4xl pb-[clamp(3rem,7vw,6.5rem)] md:mt-8">
            <Table lines={lines} />
          </div>
        </div>
        <Edge shape="dome" className="text-background [--background:#f9f0df]" />
      </section>
      <div className="shell grid grid-cols-[minmax(0,1fr)] gap-x-20 gap-y-10 pt-6 pb-24 md:pt-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:pb-20">
        <div>
          <Notes notes={notes} />
          <CartLines lines={lines} surface="var(--background)" />
          <div className="mt-6">
            <Suggestion extras={extras} lines={lines} missing={missing} />
          </div>
          <Link href="/shop" className="textlink mt-7 inline-block py-1 text-lg">
            {t("ادامهٔ خرید", "Continue shopping")}
          </Link>
        </div>
        <section aria-labelledby="summary" className="rounded-[2.5rem_2.5rem_2.5rem_7rem] bg-milk p-7 md:p-9 lg:sticky lg:top-28 lg:self-start">
          <h2 id="summary" className="text-d3">
            {t("جمع سفارش", "Summary")}
          </h2>
          <FreeShipping subtotal={subtotal} freeOver={settings.freeOver} className="mt-5" />
          <dl className="mt-7 grid grid-cols-[1fr_auto] gap-y-3">
            <dt>{t("کالاها", "Subtotal")}</dt>
            <dd className="text-end tabular-nums">{money(lang, subtotal)}</dd>
            <dt>{standard.label[lang]}</dt>
            <dd className="text-end tabular-nums">{standard.cost ? money(lang, standard.cost) : t("رایگان", "Free")}</dd>
            <dt className="mt-3 self-baseline text-lg font-medium">{t("جمع کل", "Total")}</dt>
            <dd className="mt-3 text-end">
              <LivePrice toman={total} className="heading text-d3" />
            </dd>
          </dl>
          <Button asChild size="lg" className="mt-7 w-full max-lg:hidden">
            <Link href="/checkout">{t("ثبت سفارش", "Checkout")}</Link>
          </Button>
        </section>
        <div className="fixed inset-x-3 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-4 rounded-[1.75rem] bg-milk py-3 ps-6 pe-3 shadow-[0_20px_36px_-18px_rgb(51_32_15/0.6),0_0_0_1px_rgb(82_50_20/0.07)] lg:hidden">
          <p className="text-sm leading-snug text-muted-foreground">
            {t("جمع کل", "Total")}
            <LivePrice toman={total} className="flex text-lg font-semibold text-foreground" />
          </p>
          <Button asChild size="lg" className="flex-1 px-4">
            <Link href="/checkout">{t("ثبت سفارش", "Checkout")}</Link>
          </Button>
        </div>
      </div>
    </>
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
    <ul role="status" className="mb-6 grid gap-1 rounded-[1.5rem] bg-honey/25 px-6 py-4">
      {notes.map((n) => (
        <li key={`${n.kind}-${n.name.en}-${n.label.en}`}>{say(n)}</li>
      ))}
    </ul>
  );
}
