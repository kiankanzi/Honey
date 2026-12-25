"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { subscribe } from "@/lib/actions/contact";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Say, useTwo } from "./lang";

/** One long tray with the button resting inside it. */
export function NewsletterForm({ id, className }: { id: string; className?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, {});
  const t = useTwo();
  if (state.ok)
    return (
      <p role="status" className={cn("text-lg", className)}>
        <Say>{state.message}</Say>
      </p>
    );
  return (
    <form action={action} noValidate className={className}>
      <div className="flex items-center rounded-full bg-milk p-1.5 shadow-[0_18px_34px_-24px_rgb(51_32_15/0.7)] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-ring">
        <input
          key={state.at}
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          aria-label={t("نشانی ایمیل", "Email address")}
          placeholder={t("نشانی ایمیل", "Email address")}
          defaultValue={state.values?.email}
          aria-invalid={!!state.errors?.email || undefined}
          aria-describedby={state.message ? `${id}-note` : undefined}
          className="h-12 min-w-0 flex-1 bg-transparent px-5 text-base text-bark outline-none placeholder:text-bark-soft rtl:text-end rtl:placeholder:[direction:rtl]"
        />
        <Button type="submit" disabled={pending} className="h-12 px-6 [--primary-foreground:#fdf8ee] [--primary:#33200f]">
          {pending ? t("در حال ثبت", "Signing up") : t("خبرم کنید", "Sign up")}
        </Button>
      </div>
      {state.message && (
        <p id={`${id}-note`} role="alert" className="mt-3 px-5 text-base font-medium">
          <Say>{state.errors?.email ?? state.message}</Say>
        </p>
      )}
    </form>
  );
}
