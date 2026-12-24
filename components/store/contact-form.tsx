"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sendMessage } from "@/lib/actions/contact";
import { contactSchema, type FormState } from "@/lib/validation";
import { FormNote, Submit, TextField } from "./form";

export function ContactForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} onAgain={() => setRound(round + 1)} />;
}

function Form({ onAgain }: { onAgain: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  if (state.ok)
    return (
      <div role="status" className="border-t pt-8">
        <h2 className="text-d3">Your message is with us</h2>
        <p className="mt-3 max-w-[48ch] text-lg text-muted-foreground">We&rsquo;ll reply by email to the address you gave.</p>
        <Button variant="outline" className="mt-6" onClick={onAgain}>
          Write another message
        </Button>
      </div>
    );
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <TextField name="name" label="Name" autoComplete="name" state={state} />
      <TextField name="email" label="Email" type="email" autoComplete="email" state={state} />
      <Field data-invalid={state.errors?.topic ? true : undefined} className="gap-1.5 sm:col-span-2">
        <FieldLabel htmlFor="topic" className="text-[0.9375rem]">
          What&rsquo;s it about?
        </FieldLabel>
        <Select key={state.at} name="topic" defaultValue={state.values?.topic || undefined}>
          <SelectTrigger id="topic" aria-invalid={state.errors?.topic ? true : undefined} aria-describedby={state.errors?.topic ? "topic-error" : undefined} className="w-full">
            <SelectValue placeholder="Choose a topic" />
          </SelectTrigger>
          <SelectContent>
            {contactSchema.shape.topic.options.map((t) => (
              <SelectItem key={t} value={t} className="py-2">
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.errors?.topic && (
          <FieldError id="topic-error" className="text-sm">
            {state.errors.topic}
          </FieldError>
        )}
      </Field>
      <TextField name="body" label="Message" multiline maxLength={3000} state={state} hint="Include your order number if you have one." className="sm:col-span-2" />
      <div aria-hidden className="absolute -left-[999rem]">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Submit pending={pending} busy="Sending" className="sm:col-span-2 sm:justify-self-start sm:px-10">
        Send message
      </Submit>
    </form>
  );
}
