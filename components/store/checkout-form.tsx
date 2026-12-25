"use client";

import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { placeOrder, type CheckoutState } from "@/lib/actions/cart";
import { cart, subtotalOf, type CartLine } from "@/lib/cart";
import { money, orderMoney } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { localPath, number } from "@/lib/i18n";
import { provinceName } from "@/lib/iran";
import { shippingOptions, type Settings, type ShippingMethod } from "@/lib/settings";
import type { Address } from "@/lib/types";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Notes } from "./cart-page";
import { Fold } from "./motion";
import { LivePrice } from "./price";
import { FormNote, Submit, submitWith, TextField } from "./form";
import { Jar } from "./jar";
import { Link, Say, useLang, useTwo } from "./lang";
import { Empty } from "./page-notes";
import { Photo } from "./photo";
import { ProvinceField } from "./province-field";
import { useFreshCart } from "./use-fresh-cart";

export type CheckoutDefaults = {
  signedIn: boolean;
  email?: string;
  name?: string;
  phone?: string | null;
  address?: Address | null;
};

const steps = [
  { title: { fa: "شما", en: "You" }, fields: ["name", "email", "phone"] },
  { title: { fa: "تحویل", en: "Delivery" }, fields: ["line1", "line2", "city", "region", "postcode", "country", "shipping", "note"] },
  { title: { fa: "مرور", en: "Review" }, fields: [] },
];
const rules = () => import("@/lib/validation");

/**
 * One form in three steps. Every field stays in the document, so the order goes to the server exactly
 * as it always has; the steps only decide what's in front of you.
 */
export function CheckoutForm({
  settings,
  defaults,
  readOnly,
}: {
  settings: Settings;
  defaults: CheckoutDefaults;
  readOnly: string | null;
}) {
  const router = useRouter();
  const lang = useLang();
  const t = useTwo();
  const { lines, notes, ready, check } = useFreshCart();
  const [method, setMethod] = useState<ShippingMethod>("standard");
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [local, setLocal] = useState<FormState>({});
  const [withNote, setWithNote] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // A rejected order opens the step that needs attention.
  const [answered, setAnswered] = useState(state);
  if (state !== answered) {
    setAnswered(state);
    setLocal(state);
    const wrong = Object.keys(state.errors ?? {});
    const step = steps.findIndex((s) => s.fields.some((f) => wrong.includes(f)));
    if (step >= 0) setAt(step);
  }

  useEffect(() => {
    void rules();
  }, []);

  // The heading of a new step takes focus, so it's announced and in view. A field with a mistake goes first.
  const seen = useRef(0);
  useEffect(() => {
    if (seen.current === at) return;
    seen.current = at;
    if (form.current?.querySelector('[aria-invalid="true"]')) return;
    const heading = form.current?.querySelector<HTMLElement>(`[data-step="${at}"]`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [at]);
  useEffect(() => {
    if (state.token) {
      router.push(localPath(lang, `/order/${state.token}`));
      cart.clear();
    } else if (state.stale) void check();
  }, [state, router, check, lang]);

  if (state.token)
    return (
      <p role="status" className="shell pb-40 text-lg">
        {t("سفارش ثبت شد. صفحهٔ آن دارد باز می‌شود.", "Order reserved. Opening your confirmation.")}
      </p>
    );
  if (ready && !lines.length)
    return (
      <div className="shell pb-10">
        <Notes notes={notes} />
        <Empty
          title={t("چیزی برای ثبت نیست", "There’s nothing to check out")}
          className="md:pt-10"
          action={
            <Button asChild size="lg">
              <Link href="/shop">{t("دیدن همهٔ محصولات", "Shop all products")}</Link>
            </Button>
          }
        >
          {t("اول چیزی در سبد بگذارید و بعد برگردید.", "Add something to your cart first and come back here.")}
        </Empty>
      </div>
    );

  const subtotal = subtotalOf(lines);
  const options = shippingOptions(settings, subtotal);
  const shipping = options.find((o) => o.id === method)!;
  const total = subtotal + shipping.cost;
  const a = defaults.address;

  /** Checks this step with the same rules the server uses, then moves on. */
  const next = async () => {
    const values = Object.fromEntries([...new FormData(form.current!)].filter((x): x is [string, string] => typeof x[1] === "string"));
    const { checkoutSchema, fieldErrors } = await rules();
    const result = checkoutSchema.safeParse(values);
    const errors = result.success ? {} : fieldErrors(result.error);
    const here = Object.fromEntries(Object.entries(errors).filter(([k]) => steps[at].fields.includes(k)));
    setTyped(values);
    setLocal({ errors: here });
    if (!Object.keys(here).length) return setAt(at + 1);
    setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  };

  const step = (i: number) => ({ index: i, title: steps[i].title[lang], last: i === steps.length - 1, open: at === i, done: at > i, onOpen: () => setAt(i) });
  const free = t("رایگان", "Free");

  return (
    <div className="shell grid grid-cols-[minmax(0,1fr)] gap-x-20 gap-y-6 pb-16 md:pb-28 lg:grid-cols-[minmax(0,1fr)_26rem] xl:gap-x-28">
      <aside aria-label={t("خلاصهٔ سفارش", "Order summary")} className="lg:order-last">
        <div className="hidden rounded-[2.5rem_2.5rem_2.5rem_7rem] bg-milk p-9 lg:sticky lg:top-28 lg:block">
          <h2 className="mb-6 flex items-baseline justify-between text-d3">
            {t("سفارش شما", "Your order")}
            <Link href="/cart" className="textlink font-sans text-[0.9375rem] font-normal">
              {t("تغییر", "Change")}
            </Link>
          </h2>
          <Summary lines={lines} shipping={shipping.cost} total={total} />
        </div>
        <h2 className="sr-only lg:hidden">{t("خلاصهٔ سفارش", "Order summary")}</h2>
        <Accordion type="single" collapsible className="rounded-[1.75rem] bg-milk px-6 lg:hidden">
          <AccordionItem value="summary">
            <AccordionTrigger>
              <span className="flex flex-1 items-baseline justify-between">
                {t("سفارش شما", "Your order")} <LivePrice toman={total} />
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-foreground">
              <Summary lines={lines} shipping={shipping.cost} total={total} />
              <Link href="/cart" className="textlink mt-4 inline-block py-1">
                {t("تغییر سبد", "Change your cart")}
              </Link>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </aside>

      <form
        ref={form}
        action={action}
        onSubmit={(e) => {
          if (at === steps.length - 1) return submitWith(action)(e);
          e.preventDefault();
          void next();
        }}
        noValidate
      >
        <div className="mb-6 grid gap-4 empty:hidden">
          <Notes notes={notes} />
          {readOnly && (
            <p className="rounded-[1.5rem] bg-honey/25 px-6 py-4">
              <Say>{readOnly}</Say>
            </p>
          )}
          <FormNote state={state} />
        </div>
        <input type="hidden" name="cart" value={JSON.stringify(lines.map(({ variantId, qty }) => ({ variantId, qty })))} />
        <input type="hidden" name="expected" value={total} />
        <input type="hidden" name="country" value="Iran" />
        <input type="hidden" name="lang" value={lang} />

        <Step {...step(0)} summary={[typed.name, typed.email, typed.phone]}>
          {!defaults.signedIn && (
            <p className="text-muted-foreground sm:col-span-6">
              {t("حساب دارید؟ ", "Have an account? ")}
              <Link href={`/sign-in?next=${encodeURIComponent(localPath(lang, "/checkout"))}`} className="textlink text-foreground">
                {t("وارد شوید", "Sign in")}
              </Link>
              {t(" تا این سفارش هم در آن بماند.", " and this order will be saved to it.")}
            </p>
          )}
          <TextField name="name" label={t("نام و نام خانوادگی", "Full name")} autoComplete="name" state={local} defaultValue={defaults.name} className="sm:col-span-6" />
          <TextField name="phone" label={t("موبایل", "Mobile")} type="tel" inputMode="tel" latin autoComplete="tel" state={local} defaultValue={defaults.phone ?? ""} hint={t("پیک با همین شماره تماس می‌گیرد", "The courier calls this number")} className="sm:col-span-3" />
          <TextField name="email" label={t("ایمیل", "Email")} type="email" latin autoComplete="email" state={local} defaultValue={defaults.email} className="sm:col-span-3" />
          <Button type="submit" size="lg" className="mt-1 w-full sm:col-span-6 sm:w-auto sm:justify-self-start">
            {t("بعدی: تحویل", "Continue to delivery")}
          </Button>
        </Step>

        <Step
          {...step(1)}
          summary={[
            [provinceName(lang, typed.region ?? ""), typed.city].filter(Boolean).join(t("، ", ", ")),
            [typed.line1, typed.line2].filter(Boolean).join(t("، ", ", ")),
            `${shipping.label[lang]}${t("، ", ", ")}${shipping.cost ? money(lang, shipping.cost) : free.toLowerCase()}`,
          ]}
        >
          <ProvinceField state={local} defaultValue={a?.region} className="sm:col-span-3" />
          <TextField name="city" label={t("شهر", "City")} autoComplete="address-level2" state={local} defaultValue={a?.city} className="sm:col-span-3" />
          <TextField name="line1" label={t("نشانی", "Street address")} autoComplete="address-line1" state={local} defaultValue={a?.line1} hint={t("خیابان، کوچه و پلاک", "Street, alley and number")} className="sm:col-span-6" />
          <TextField name="line2" label={t("واحد و طبقه", "Flat and floor")} autoComplete="address-line2" optional state={local} defaultValue={a?.line2} className="sm:col-span-3" />
          <TextField name="postcode" label={t("کد پستی", "Postal code")} autoComplete="postal-code" inputMode="numeric" latin state={local} defaultValue={a?.postcode} className="sm:col-span-3" />
          <p className="text-[0.9375rem] text-muted-foreground sm:col-span-6">{t("فعلاً فقط داخل ایران می‌فرستیم.", "We ship within Iran only for now.")}</p>
          {defaults.signedIn && (
            <label className="flex cursor-pointer items-center gap-3 sm:col-span-6">
              <Checkbox name="remember" defaultChecked />
              {t("این نشانی در حسابم بماند", "Save this address to my account")}
            </label>
          )}
          <RadioGroup name="shipping" value={method} onValueChange={(v) => setMethod(v as ShippingMethod)} aria-label={t("روش ارسال", "Delivery")} className="mt-3 gap-3 sm:col-span-6 sm:grid-cols-2">
            {options.map((o) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-start gap-3.5 rounded-[1.75rem] bg-muted p-5 transition-[background-color,box-shadow] duration-300 ease-settle hover:bg-wax has-data-[state=checked]:bg-wax has-data-[state=checked]:shadow-[inset_0_0_0_2px_var(--primary)]"
              >
                <RadioGroupItem value={o.id} className="mt-1" />
                <span className="flex-1">
                  <span className="flex flex-wrap justify-between gap-x-3 font-medium">
                    {o.label[lang]}
                    <span className="tabular-nums">{o.cost ? money(lang, o.cost) : free}</span>
                  </span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-relaxed text-muted-foreground">{o.detail[lang]}</span>
                </span>
              </label>
            ))}
          </RadioGroup>
          <div className="sm:col-span-6">
            {!withNote && (
              <button type="button" onClick={() => setWithNote(true)} className="textlink py-1">
                {t("نوشتن پیام هدیه یا یادداشت برای پیک", "Add a gift message or a note for the courier")}
              </button>
            )}
            <Fold open={withNote}>
              <TextField name="note" label={t("یادداشت بسته", "Note for the parcel")} optional multiline rows={3} maxLength={500} state={local} hint={t("پیام هدیه، یا هر چیزی که پیک باید بداند.", "A gift message, or anything the courier should know.")} />
            </Fold>
          </div>
          <Button type="submit" size="lg" className="mt-1 w-full sm:col-span-6 sm:w-auto sm:justify-self-start">
            {t("بعدی: مرور سفارش", "Review your order")}
          </Button>
        </Step>

        <Step {...step(2)}>
          {typed.note && (
            <p className="sm:col-span-6">
              <span className="font-medium">{t("یادداشت شما: ", "Your note: ")}</span>
              <bdi>{typed.note}</bdi>
            </p>
          )}
          <div className="rounded-[2rem] bg-wax p-6 sm:col-span-6 md:p-8">
            <h3 className="text-d4">{t("پرداخت آنلاین هنوز فعال نیست", "Online payment isn’t available yet")}</h3>
            <p className="mt-1.5 max-w-[60ch] text-pretty text-muted-foreground">
              {t(
                "با ثبت سفارش، کالاها برایتان کنار گذاشته می‌شود و یک شمارهٔ سفارش می‌گیرید. پولی کم نمی‌شود. برای هماهنگی پرداخت با شما تماس می‌گیریم و تا آن وقت چیزی فرستاده نمی‌شود.",
                "Placing this order reserves your items and gives you an order number. Nothing is charged. We’ll contact you to arrange payment, and nothing ships until that’s done.",
              )}
            </p>
          </div>
          <div className="sm:col-span-6">
            <Submit pending={pending} busy={t("در حال ثبت", "Reserving")} disabled={pending || !ready || !lines.length} className="w-full sm:w-auto sm:min-w-72">
              {t(`ثبت سفارش، ${money(lang, total)}`, `Reserve order, ${money(lang, total)}`)}
            </Submit>
            <p className="mt-4 max-w-[60ch] text-[0.9375rem] text-muted-foreground">
              {t("با ثبت سفارش، ", "By placing this order you agree to our ")}
              <Link href="/terms" className="textlink">
                {t("شرایط فروش", "terms")}
              </Link>
              {t(" و ", " and ")}
              <Link href="/privacy" className="textlink">
                {t("حریم خصوصی", "privacy policy")}
              </Link>
              {t(" را می‌پذیرید.", ".")}
            </p>
          </div>
        </Step>
      </form>
    </div>
  );
}

/** One step on a thread of honey. The thread fills as far as you've come. */
function Step({
  index,
  title,
  open,
  done,
  last,
  onOpen,
  summary,
  children,
}: {
  index: number;
  title: string;
  open: boolean;
  done: boolean;
  last: boolean;
  onOpen: () => void;
  /** What was filled in, shown once the step is behind you. */
  summary?: (string | undefined)[];
  children: React.ReactNode;
}) {
  const lang = useLang();
  const t = useTwo();
  return (
    <section aria-labelledby={`step-${index}`} className="relative pb-8 md:pb-11">
      {!last && (
        <span aria-hidden className={cn("absolute start-[1.5rem] top-12 bottom-0 w-1 -translate-x-1/2 overflow-hidden rounded-full bg-wax rtl:translate-x-1/2 md:start-[1.75rem]", open && "max-sm:hidden")}>
          <span className={cn("block h-full origin-top bg-honey transition-transform duration-900 ease-settle", !done && "scale-y-0")} />
        </span>
      )}
      <div className="flex items-start gap-4 md:gap-6">
        <span
          aria-hidden
          className={cn(
            "relative z-1 grid size-12 shrink-0 rotate-45 place-items-center rounded-[14%_50%_50%_50%] bg-wax heading text-lg text-muted-foreground transition-colors duration-500 md:size-14 md:text-xl",
            (open || done) && "bg-honey text-bark",
          )}
        >
          <span className="-rotate-45">{done ? <Check className="size-5" strokeWidth={2} /> : number(lang, index + 1)}</span>
        </span>
        <div className={cn("min-w-0 flex-1", !open && !done && "text-muted-foreground")}>
          <h2 id={`step-${index}`} data-step={index} tabIndex={-1} aria-current={open ? "step" : undefined} className="scroll-mt-26 text-d2 leading-[1.35]! outline-none">
            {title}
          </h2>
          {done && (
            <p className="mt-1.5 grid justify-items-start text-lg leading-relaxed break-words text-muted-foreground">
              {summary?.filter(Boolean).map((line) => (
                <bdi key={line}>{line}</bdi>
              ))}
            </p>
          )}
        </div>
        {done && (
          <button type="button" onClick={onOpen} className="textlink mt-2 py-2">
            {t("تغییر", "Change")}
            <span className="sr-only"> {title}</span>
          </button>
        )}
      </div>
      <Fold open={open} className="sm:ps-16 md:ps-20">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-5 pt-5 pb-2 sm:grid-cols-6">{children}</div>
      </Fold>
    </section>
  );
}

/** A thing on an order: its jar if we have it cut out, otherwise its photo. */
export function Thumb({ slug, image, className }: { slug: string; image: string; className?: string }) {
  const cutout = cutoutFor(slug);
  return (
    <span className={cn("pebble relative flex aspect-square shrink-0 items-end justify-center overflow-hidden bg-wax pb-[7%]", className)}>
      {cutout ? <Jar src={cutout} sizes="5rem" flies={false} className="w-[66%]" /> : <Photo src={image} alt="" sizes="6rem" />}
    </span>
  );
}

function Summary({ lines, shipping, total }: { lines: CartLine[]; shipping: number; total: number }) {
  const lang = useLang();
  const t = useTwo();
  return (
    <>
      <ul className="grid gap-4">
        {lines.map((l) => (
          <li key={l.variantId} className="flex items-center gap-4">
            <Thumb slug={l.slug} image={l.image} className="w-16" />
            <div className="min-w-0 flex-1">
              <p className="leading-snug font-medium">{l.name[lang]}</p>
              <p className="mt-0.5 text-[0.9375rem] leading-snug text-muted-foreground">
                {l.label[lang]}
                {l.qty > 1 && t(`، ${number(lang, l.qty)} تا`, `, ${l.qty} of them`)}
              </p>
            </div>
            <p className="tabular-nums">{money(lang, l.price * l.qty)}</p>
          </li>
        ))}
      </ul>
      <Totals subtotal={total - shipping} shipping={shipping} total={total} className="mt-7" />
    </>
  );
}

/** Orders from before the shop sold in toman keep their dollars. */
export function Totals({ subtotal, shipping, total, currency = "IRT", className }: { subtotal: number; shipping: number; total: number; currency?: "IRT" | "USD"; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  return (
    <dl className={cn("grid grid-cols-[1fr_auto] gap-y-2.5", className)}>
      <dt>{t("کالاها", "Subtotal")}</dt>
      <dd className="text-end tabular-nums">{orderMoney(lang, subtotal, currency)}</dd>
      <dt>{t("ارسال", "Shipping")}</dt>
      <dd className="text-end tabular-nums">{shipping ? orderMoney(lang, shipping, currency) : t("رایگان", "Free")}</dd>
      <dt className="pt-2 text-lg font-medium">{t("جمع کل", "Total")}</dt>
      <dd className="pt-2 text-end">{currency === "IRT" ? <LivePrice toman={total} className="heading text-d4" /> : <span className="heading text-d4">{orderMoney(lang, total, currency)}</span>}</dd>
    </dl>
  );
}
