"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribe } from "@/lib/actions/contact";
import type { FormState } from "@/lib/validation";

export function NewsletterForm({ id, className }: { id: string; className?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, {});
  if (state.ok)
    return (
      <p role="status" className={className}>
        {state.message}
      </p>
    );
  return (
    <form action={action} noValidate className={className}>
      <div className="flex gap-2.5 max-[26rem]:flex-col">
        <Input
          key={state.at}
          name="email"
          type="email"
          autoComplete="email"
          aria-label="Email address"
          placeholder="Email address"
          defaultValue={state.values?.email}
          aria-invalid={!!state.errors?.email || undefined}
          aria-describedby={state.message ? `${id}-note` : undefined}
          className="h-13 [footer_&]:h-11 [footer_&]:bg-transparent"
        />
        <Button type="submit" disabled={pending} className="h-13 [footer_&]:h-11">
          {pending ? "Signing up" : "Sign up"}
        </Button>
      </div>
      {state.message && (
        <p id={`${id}-note`} role="alert" className="mt-2.5 text-sm text-destructive">
          {state.message}
        </p>
      )}
    </form>
  );
}
