"use client";

import { useId, useState } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { provinces } from "@/lib/iran";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Say, useLang, useTwo } from "./lang";

/** The province, kept by its Persian name in either language. */
export function ProvinceField({ state, defaultValue, className }: { state: FormState; defaultValue?: string; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  const id = useId();
  const known = provinces.some((p) => p.fa === defaultValue) ? defaultValue! : "";
  const [value, setValue] = useState(state.values?.region ?? known);
  const error = !value || state.values?.region === value ? state.errors?.region : undefined;
  // Persian keeps the order of its own alphabet.
  const list = lang === "fa" ? provinces : [...provinces].sort((a, b) => a.en.localeCompare(b.en));
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id} className="text-[0.9375rem]">
        {t("استان", "Province")}
      </FieldLabel>
      <input type="hidden" name="region" value={value} />
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger id={id} size="field" className="w-full" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}>
          <SelectValue placeholder={t("انتخاب کنید", "Choose one")} />
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-80">
          {list.map((p) => (
            <SelectItem key={p.en} value={p.fa}>
              {p[lang]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <FieldError id={`${id}-error`} className="text-sm">
          <Say>{error}</Say>
        </FieldError>
      )}
    </Field>
  );
}
