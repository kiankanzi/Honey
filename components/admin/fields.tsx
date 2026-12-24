"use client";

import { ImagePlus, X } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Photo } from "@/components/store/photo";
import { uploadImage } from "@/lib/actions/admin-media";
import type { ImageRef } from "@/lib/types";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";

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
  const error = state.errors?.[name];
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id} className="text-[0.9375rem]">
        {label}
      </FieldLabel>
      <Select key={state.at} name={name} defaultValue={state.values?.[name] || defaultValue || undefined}>
        <SelectTrigger id={id} className="w-full" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}>
          <SelectValue placeholder="Choose" />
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
          {error}
        </FieldError>
      )}
    </Field>
  );
}

export function SwitchField({ name, label, hint, defaultChecked, state }: { name: string; label: string; hint?: string; defaultChecked: boolean; state: FormState }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6 py-1">
      <span>
        <span className="block text-[0.9375rem] font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted-foreground">{hint}</span>}
      </span>
      <Switch key={state.at} name={name} defaultChecked={state.values ? state.values[name] === "on" : defaultChecked} />
    </label>
  );
}

/** Uploads the chosen files one after another and hands back their addresses. */
function useUpload(onDone: (src: string) => void) {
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
      aria-label="Upload images"
      tabIndex={-1}
      onChange={(e) => {
        const files = [...(e.target.files ?? [])];
        e.target.value = "";
        setError("");
        start(async () => {
          for (const file of files) {
            if (file.size > 4 * 1024 * 1024) {
              setError(`${file.name} is over 4 MB. Export a smaller one and try again.`);
              continue;
            }
            const data = new FormData();
            data.set("file", file);
            const r = await uploadImage(data).catch(() => ({ error: "The upload failed. Try again." }));
            if ("error" in r) setError(r.error);
            else onDone(r.src);
          }
        });
      }}
    />
  );
  return { field, error, pending, open: () => input.current?.click() };
}

export function ImagesField({ initial, state }: { initial: ImageRef[]; state: FormState }) {
  const [images, setImages] = useState(initial);
  const upload = useUpload((src) => setImages((now) => [...now, { src, alt: "" }]));
  const error = upload.error || state.errors?.images;
  const change = (i: number, next: Partial<ImageRef>) => setImages(images.map((im, at) => (at === i ? { ...im, ...next } : im)));
  return (
    <div>
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      {upload.field}
      <ul className="grid gap-3">
        {images.map((image, i) => (
          <li key={image.src + i} className="flex items-center gap-4">
            <div className="relative aspect-4/5 w-16 shrink-0 overflow-hidden rounded-sm bg-ivory">
              <Photo src={image.src} alt="" sizes="64px" />
            </div>
            <div className="min-w-0 flex-1">
              <Input value={image.alt} aria-label={`Description of image ${i + 1}`} placeholder="What does it show?" maxLength={200} onChange={(e) => change(i, { alt: e.target.value })} />
              <div className="mt-1.5 flex gap-4 text-sm">
                {i === 0 ? (
                  <span className="text-muted-foreground">Main image</span>
                ) : (
                  <button type="button" className="textlink" onClick={() => setImages([image, ...images.filter((_, at) => at !== i)])}>
                    Make main image
                  </button>
                )}
              </div>
            </div>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove image ${i + 1}`} onClick={() => setImages(images.filter((_, at) => at !== i))}>
              <X strokeWidth={1.5} />
            </Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" className={images.length ? "mt-4" : undefined} disabled={upload.pending || images.length >= 8} onClick={upload.open}>
        <ImagePlus strokeWidth={1.5} />
        {upload.pending ? "Uploading" : "Upload images"}
      </Button>
      <p className="mt-2 text-sm text-muted-foreground">JPEG, PNG or WebP up to 4 MB. Portrait, 4 by 5, looks best. The second image shows on hover.</p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function CoverField({ initial, state }: { initial?: ImageRef; state: FormState }) {
  const [src, setSrc] = useState(state.values?.coverSrc ?? initial?.src ?? "");
  const upload = useUpload(setSrc);
  const error = upload.error || state.errors?.coverSrc;
  return (
    <div className="grid gap-4">
      <input type="hidden" name="coverSrc" value={src} />
      {upload.field}
      {src && (
        <div className="relative aspect-3/2 overflow-hidden rounded-sm bg-ivory">
          <Photo src={src} alt="" sizes="24rem" />
        </div>
      )}
      <Button type="button" variant="outline" size="sm" className="justify-self-start" disabled={upload.pending} onClick={upload.open}>
        <ImagePlus strokeWidth={1.5} />
        {upload.pending ? "Uploading" : src ? "Replace image" : "Upload image"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

type Size = { key: number; id?: string; label: string; sku: string; price: string; stock: string; was?: number };

export function VariantsField({ initial, state }: { initial: { id: string; label: string; sku: string; priceCents: number; stock: number }[]; state: FormState }) {
  const next = useRef(initial.length + 1);
  const [sizes, setSizes] = useState<Size[]>(() =>
    initial.length
      ? initial.map((v, key) => ({ key, id: v.id, label: v.label, sku: v.sku, price: (v.priceCents / 100).toFixed(2), stock: String(v.stock), was: v.stock }))
      : [{ key: 0, label: "", sku: "", price: "", stock: "0" }],
  );
  const change = (key: number, part: Partial<Size>) => setSizes(sizes.map((s) => (s.key === key ? { ...s, ...part } : s)));
  const cell = (s: Size, field: "label" | "sku" | "price" | "stock", label: string, i: number, props?: React.ComponentProps<"input">) => (
    <label className="grid gap-1 text-sm text-muted-foreground">
      <span className={i ? "sm:sr-only" : undefined}>{label}</span>
      <Input value={s[field]} onChange={(e) => change(s.key, { [field]: e.target.value })} {...props} />
    </label>
  );
  return (
    <div>
      <input
        type="hidden"
        name="variants"
        value={JSON.stringify(sizes.map(({ id, label, sku, price, stock, was }) => ({ id, label, sku, price: price || "none", stock: stock || "none", was })))}
      />
      <ul className="grid gap-3 max-sm:gap-6">
        {sizes.map((s, i) => (
          <li key={s.key} className="grid grid-cols-2 items-end gap-2.5 sm:grid-cols-[1.2fr_1.6fr_1fr_1fr_auto]">
            {cell(s, "label", "Size", i, { placeholder: "250 g" })}
            {cell(s, "sku", "SKU", i, { placeholder: "HV-ACA-250" })}
            {cell(s, "price", "Price, $", i, { inputMode: "decimal", placeholder: "14.00" })}
            {cell(s, "stock", "Stock", i, { inputMode: "numeric" })}
            <Button type="button" variant="ghost" size="icon" disabled={sizes.length === 1} aria-label={`Remove size ${s.label || i + 1}`} onClick={() => setSizes(sizes.filter((x) => x.key !== s.key))}>
              <X strokeWidth={1.5} />
            </Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setSizes([...sizes, { key: next.current++, label: "", sku: "", price: "", stock: "0" }])}>
        Add a size
      </Button>
      {state.errors?.variants && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {state.errors.variants}
        </p>
      )}
    </div>
  );
}
