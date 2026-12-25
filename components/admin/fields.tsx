"use client";

import { ImagePlus, X } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { TextField } from "@/components/store/form";
import { Say, useLang, useTwo } from "@/components/store/lang";
import { Photo } from "@/components/store/photo";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { uploadImage } from "@/lib/actions/admin-media";
import { own } from "@/lib/admin/fields";
import { sizeEn, sizeFields } from "@/lib/admin/sizes";
import { sizeFa } from "@/lib/format";
import { digits, latinDigits, number, type Both, type Lang } from "@/lib/i18n";
import type { ImageRef } from "@/lib/types";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";

/** The same height and corners as a text field. */
export const trigger = "w-full rounded-2xl ps-4.5 pe-4 text-base data-[size=default]:h-12";

/** Text fields that hold Persian read from the right, and English ones from the left, whichever language the page is in. */
export const script: Both = {
  fa: "[&_input]:[direction:rtl] [&_textarea]:[direction:rtl]",
  en: "[&_input]:[direction:ltr] [&_textarea]:[direction:ltr]",
};

function Alert({ children, className }: { children: string | undefined; className?: string }) {
  return children ? (
    <p role="alert" className={cn("text-sm text-destructive", className)}>
      <Say>{children}</Say>
    </p>
  ) : null;
}

/** A text field for a number, in the digits of the page. Either kind of digits can be typed. */
export function NumberField({ defaultValue, ...props }: Omit<React.ComponentProps<typeof TextField>, "defaultValue"> & { defaultValue?: number | null }) {
  const lang = useLang();
  return <TextField inputMode="numeric" defaultValue={defaultValue == null ? "" : digits(lang, defaultValue)} {...props} />;
}

export function SelectField({
  name,
  label,
  options,
  defaultValue,
  state,
  hint,
  className,
}: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  state: FormState;
  hint?: string;
  className?: string;
}) {
  const id = `${name}-${useId()}`;
  const t = useTwo();
  const error = state.errors?.[name];
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id} className="text-[0.9375rem]">
        {label}
      </FieldLabel>
      <Select key={state.at} name={name} defaultValue={state.values?.[name] || defaultValue || undefined}>
        <SelectTrigger id={id} className={trigger} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}>
          <SelectValue placeholder={t("انتخاب کنید", "Choose")} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} className="py-2">
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && <FieldDescription className="text-sm">{hint}</FieldDescription>}
      {error && (
        <FieldError id={`${id}-error`} className="text-sm">
          <Say>{error}</Say>
        </FieldError>
      )}
    </Field>
  );
}

/** Known categories are suggested in the language of the page. Any other word makes a new one. */
export function CategoryField({ known, value, state }: { known: Record<string, Both>; value?: string; state: FormState }) {
  const id = useId();
  const lang = useLang();
  const t = useTwo();
  const labels = Object.values(known).map((c) => c[lang]);
  return (
    <div>
      <TextField
        name="category"
        label={t("دسته", "Category")}
        list={id}
        autoComplete="off"
        maxLength={40}
        state={state}
        defaultValue={value && (known[value]?.[lang] ?? value)}
        hint={t(`مثل ${labels.slice(0, 3).join("، ")}. نام تازه هم می‌شود نوشت.`, `Such as ${labels.slice(0, 3).join(", ")}. A new name works too.`)}
      />
      <datalist id={id}>
        {labels.map((l) => (
          <option key={l} value={l} />
        ))}
      </datalist>
    </div>
  );
}

export function SwitchField({ name, label, hint, defaultChecked, state }: { name: string; label: string; hint?: string; defaultChecked: boolean; state: FormState }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6 py-1">
      <span>
        <span className="block text-[0.9375rem] font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted-foreground">{hint}</span>}
      </span>
      <Switch key={state.at} name={name} defaultChecked={state.values ? state.values[name] === "on" : defaultChecked} className="mt-1 rtl:*:data-checked:-translate-x-[calc(100%-2px)]!" />
    </label>
  );
}

const MAX_MB = 4;

/** Uploads the chosen files one after another and hands back their addresses. */
function useUpload(onDone: (src: string) => void) {
  const lang = useLang();
  const t = useTwo();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const field = (
    <input
      ref={input}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      multiple
      className="sr-only"
      aria-label={t("بارگذاری تصویر", "Upload images")}
      tabIndex={-1}
      onChange={(e) => {
        const files = [...(e.target.files ?? [])];
        e.target.value = "";
        setError("");
        start(async () => {
          for (const file of files) {
            if (file.size > MAX_MB * 1024 * 1024) {
              setError(`admin.upload.big|${MAX_MB}`);
              continue;
            }
            const data = new FormData();
            data.set("file", file);
            data.set("lang", lang);
            const r = await uploadImage(data).catch(() => ({ error: "admin.upload.failed" }));
            if ("error" in r) setError(r.error);
            else onDone(r.src);
          }
        });
      }}
    />
  );
  return { field, error, pending, open: () => input.current?.click() };
}

type Picture = { src: string; fa: string; en: string };

export function ImagesField({ images: saved, alts, state }: { images: ImageRef[]; alts: string[]; state: FormState }) {
  const lang = useLang();
  const t = useTwo();
  const [images, setImages] = useState<Picture[]>(() => saved.map((im, i) => ({ src: im.src, fa: alts[i] ?? "", en: own(im.alt, alts[i]) ?? "" })));
  const upload = useUpload((src) => setImages((now) => [...now, { src, fa: "", en: "" }]));
  const change = (i: number, next: Partial<Picture>) => setImages(images.map((im, at) => (at === i ? { ...im, ...next } : im)));
  return (
    <div>
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      {upload.field}
      <ul className="grid gap-5">
        {images.map((image, i) => {
          const n = number(lang, i + 1);
          return (
            <li key={image.src + i} className="flex items-start gap-4">
              <div className="relative aspect-4/5 w-20 shrink-0 overflow-hidden rounded-sm bg-muted">
                <Photo src={image.src} alt="" sizes="80px" />
              </div>
              <div className="grid min-w-0 flex-1 gap-2">
                <Input
                  dir="rtl"
                  value={image.fa}
                  aria-label={t(`شرح فارسی تصویر ${n}`, `Persian description of image ${n}`)}
                  placeholder={t("چه چیزی دیده می‌شود؟", "What does it show, in Persian?")}
                  maxLength={200}
                  onChange={(e) => change(i, { fa: e.target.value })}
                />
                <Input
                  dir="ltr"
                  value={image.en}
                  aria-label={t(`شرح انگلیسی تصویر ${n}`, `English description of image ${n}`)}
                  placeholder={t("شرح انگلیسی، اختیاری", "In English, optional")}
                  maxLength={200}
                  onChange={(e) => change(i, { en: e.target.value })}
                />
                <div className="text-sm">
                  {i === 0 ? (
                    <span className="text-muted-foreground">{t("تصویر اصلی", "Main image")}</span>
                  ) : (
                    <button type="button" className="textlink" onClick={() => setImages([image, ...images.filter((_, at) => at !== i)])}>
                      {t("تصویر اصلی شود", "Make main image")}
                    </button>
                  )}
                </div>
              </div>
              <Button type="button" variant="ghost" size="icon" aria-label={t(`برداشتن تصویر ${n}`, `Remove image ${n}`)} onClick={() => setImages(images.filter((_, at) => at !== i))}>
                <X strokeWidth={1.5} />
              </Button>
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="outline" size="sm" className={images.length ? "mt-4" : undefined} disabled={upload.pending || images.length >= 8} onClick={upload.open}>
        <ImagePlus strokeWidth={1.5} />
        {upload.pending ? t("در حال بارگذاری", "Uploading") : t("بارگذاری تصویر", "Upload images")}
      </Button>
      <p className="mt-2 text-sm text-muted-foreground">
        {t(
          "JPEG، PNG یا WebP تا ۴ مگابایت. تصویر ایستادهٔ ۴ در ۵ بهتر از همه می‌نشیند. تصویر دوم وقتی اشاره‌گر روی محصول برود دیده می‌شود.",
          "JPEG, PNG or WebP up to 4 MB. Portrait, 4 by 5, looks best. The second image shows on hover.",
        )}
      </p>
      <Alert className="mt-2">{upload.error || state.errors?.images}</Alert>
    </div>
  );
}

export function CoverField({ initial, state }: { initial?: ImageRef; state: FormState }) {
  const t = useTwo();
  const [src, setSrc] = useState(state.values?.coverSrc ?? initial?.src ?? "");
  const upload = useUpload(setSrc);
  return (
    <div className="grid gap-4">
      <input type="hidden" name="coverSrc" value={src} />
      {upload.field}
      {src && (
        <div className="relative aspect-3/2 overflow-hidden rounded-sm bg-muted">
          <Photo src={src} alt="" sizes="24rem" />
        </div>
      )}
      <Button type="button" variant="outline" size="sm" className="justify-self-start" disabled={upload.pending} onClick={upload.open}>
        <ImagePlus strokeWidth={1.5} />
        {upload.pending ? t("در حال بارگذاری", "Uploading") : src ? t("عوض کردن تصویر", "Replace image") : t("بارگذاری تصویر", "Upload image")}
      </Button>
      <Alert>{upload.error || state.errors?.coverSrc}</Alert>
    </div>
  );
}

type Size = { key: number; id?: string; fa: string; en: string; sku: string; price: string; stock: string; was?: number };
type Saved = { id: string; label: string; labelFa: string | null; sku: string; priceToman: number | null; stock: number };

/** «390000» becomes ۳۹۰٬۰۰۰ once it's typed. Anything that isn't a number is left for the server to point out. */
function grouped(lang: Lang, typed: string) {
  const plain = latinDigits(typed).replace(/[,٬،\s]/g, "");
  return /^\d{1,9}$/.test(plain) ? number(lang, Number(plain)) : typed;
}

export function VariantsField({ initial, state }: { initial: Saved[]; state: FormState }) {
  const lang = useLang();
  const t = useTwo();
  const next = useRef(initial.length + 1);
  const empty = (key: number): Size => ({ key, fa: "", en: "", sku: "", price: "", stock: digits(lang, 0) });
  const [sizes, setSizes] = useState<Size[]>(() =>
    initial.length
      ? initial.map((v, key) => ({
          key,
          id: v.id,
          ...sizeFields(v),
          sku: v.sku,
          price: v.priceToman ? number(lang, v.priceToman) : "",
          stock: digits(lang, v.stock),
          was: v.stock,
        }))
      : [empty(0)],
  );
  const change = (key: number, part: Partial<Size>) => setSizes((now) => now.map((s) => (s.key === key ? { ...s, ...part } : s)));
  const cell = (s: Size, field: "fa" | "en" | "sku" | "price" | "stock", label: string, i: number, props?: React.ComponentProps<"input">) => (
    <label className="grid content-end gap-1 text-sm text-muted-foreground">
      <span className={i ? "sm:sr-only" : undefined}>{label}</span>
      <Input value={s[field]} onChange={(e) => change(s.key, { [field]: e.target.value })} {...props} className="px-3.5 text-foreground" />
    </label>
  );
  return (
    <div>
      <input
        type="hidden"
        name="variants"
        value={JSON.stringify(sizes.map(({ id, fa, en, sku, price, stock, was }) => ({ id, fa, en, sku, price, stock, was })))}
      />
      <ul className="grid gap-3 max-sm:gap-6">
        {sizes.map((s, i) => (
          <li key={s.key}>
            <div className="grid grid-cols-2 items-end gap-2.5 sm:grid-cols-[1.1fr_1fr_1.5fr_1.3fr_0.8fr_auto]">
              {cell(s, "fa", t("اندازه", "Size in Persian"), i, { dir: "rtl", placeholder: sizeFa(s.en) ?? "۲۵۰ گرم" })}
              {cell(s, "en", t("به انگلیسی", "In English"), i, { dir: "ltr", placeholder: sizeEn(s.fa) ?? "250 g" })}
              {cell(s, "sku", t("کد انبار", "SKU"), i, { dir: "ltr", placeholder: "HV-ACA-250" })}
              {cell(s, "price", t("قیمت، تومان", "Price, toman"), i, {
                inputMode: "numeric",
                placeholder: number(lang, 390_000),
                onBlur: (e) => change(s.key, { price: grouped(lang, e.target.value) }),
              })}
              {cell(s, "stock", t("موجودی", "Stock"), i, { inputMode: "numeric" })}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mb-0.5"
                disabled={sizes.length === 1}
                aria-label={t(`برداشتن اندازهٔ ${s.fa || s.en || number(lang, i + 1)}`, `Remove size ${s.en || s.fa || i + 1}`)}
                onClick={() => setSizes(sizes.filter((x) => x.key !== s.key))}
              >
                <X strokeWidth={1.5} />
              </Button>
            </div>
            {s.id && !s.price && <p className="mt-1.5 text-sm text-amber-ink">{t("تا قیمت نداشته باشد فروخته نمی‌شود.", "Not on sale until it has a price.")}</p>}
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setSizes([...sizes, empty(next.current++)])}>
        {t("یک اندازهٔ دیگر", "Add a size")}
      </Button>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("وزن و حجم خودش ترجمه می‌شود: یکی از دو نام را بنویسید کافی است.", "Weights and volumes translate themselves, so one of the two names is enough.")}
      </p>
      <Alert className="mt-2">{state.errors?.variants}</Alert>
    </div>
  );
}
