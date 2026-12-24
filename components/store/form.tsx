"use client";

import { startTransition, useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";

type Shared = { name: string; label: string; state: FormState; hint?: string; optional?: boolean; className?: string };

/**
 * React empties a form once its action has run. This submits without that, for forms
 * with choices (delivery, rating) that should survive a rejected submit.
 */
export const submitWith = (action: (data: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => action(data));
};

/** One labelled field: keeps what was typed after a rejected submit and shows its own error. */
export function TextField({
  name,
  label,
  state,
  hint,
  optional,
  className,
  multiline,
  rows = 5,
  defaultValue,
  ...props
}: Shared & { multiline?: boolean; rows?: number } & Omit<React.ComponentProps<"input">, "name">) {
  // The page you came from stays in the document, hidden, so a plain name could appear twice.
  const id = `${name}-${useId()}`;
  const error = state.errors?.[name];
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name,
    defaultValue: state.values?.[name] ?? defaultValue,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": describedBy,
  };
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id} className="text-[0.9375rem]">
        {label}
        {optional && <span className="font-normal text-muted-foreground">Optional</span>}
      </FieldLabel>
      {multiline ? (
        <Textarea {...common} rows={rows} maxLength={props.maxLength} className="field-sizing-fixed bg-card px-3.5 py-2.5 text-base md:text-base" />
      ) : (
        <Input {...common} {...props} />
      )}
      {hint && (
        <FieldDescription id={`${id}-hint`} className="text-sm">
          {hint}
        </FieldDescription>
      )}
      {error && (
        <FieldError id={`${id}-error`} className="text-sm">
          {error}
        </FieldError>
      )}
    </Field>
  );
}

/** Says what went wrong and moves focus to the first field that needs attention. */
export function FormNote({ state }: { state: FormState }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!state.at || state.ok) return;
    const first = ref.current?.closest("form")?.querySelector<HTMLElement>('[aria-invalid="true"]');
    (first ?? ref.current)?.focus();
  }, [state]);
  if (!state.message) return null;
  return (
    <p
      ref={ref}
      tabIndex={-1}
      role={state.ok ? "status" : "alert"}
      className={cn(
        "rounded-md border px-4 py-3 text-[0.9375rem] outline-none",
        state.ok ? "border-forest/30 bg-forest/5" : "border-destructive/40 bg-destructive/5 text-destructive",
      )}
    >
      {state.message}
    </p>
  );
}

export function Submit({
  pending,
  children,
  busy,
  ...props
}: React.ComponentProps<typeof Button> & { pending: boolean; busy: string }) {
  return (
    <Button type="submit" size="lg" disabled={pending} {...props}>
      {pending ? busy : children}
    </Button>
  );
}
