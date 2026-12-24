"use client";

import { Star } from "lucide-react";
import { useActionState, useState } from "react";
import { submitReview } from "@/lib/actions/reviews";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { FormNote, Submit, submitWith, TextField } from "./form";

const words = ["", "Not for me", "Fine", "Good", "Very good", "Excellent"];

export function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitReview, {});
  const [rating, setRating] = useState(0);
  if (state.ok)
    return (
      <p role="status" className="mt-8 border-t pt-6 text-lg">
        {state.message}
      </p>
    );
  return (
    <form action={action} onSubmit={submitWith(action)} noValidate className="mt-8 grid max-w-xl gap-5 border-t pt-8">
      <h3 className="text-d4">Write a review</h3>
      <FormNote state={state} />
      <input type="hidden" name="productId" value={productId} />
      <fieldset>
        <legend className="mb-1 text-[0.9375rem] font-medium">Rating</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-sm p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-ring">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <Star aria-hidden className={cn("size-6 text-gold", n <= rating && "fill-gold")} strokeWidth={1.5} />
              <span className="sr-only">{`${n} out of 5, ${words[n]}`}</span>
            </label>
          ))}
          <span aria-hidden className="ms-2 text-sm text-muted-foreground">
            {words[rating]}
          </span>
        </div>
        {state.errors?.rating && <p className="mt-1 text-sm text-destructive">{state.errors.rating}</p>}
      </fieldset>
      <TextField name="title" label="Title" state={state} maxLength={80} />
      <TextField name="body" label="Your review" state={state} multiline maxLength={1500} />
      <Submit pending={pending} busy="Sending" className="justify-self-start">
        Send review
      </Submit>
    </form>
  );
}
