"use client";

import { Star } from "lucide-react";
import { useActionState, useState } from "react";
import { submitReview } from "@/lib/actions/reviews";
import type { FormState } from "@/lib/validation";
import { number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Say, useLang, useTwo } from "./lang";
import { FormNote, Submit, submitWith, TextField } from "./form";

const words = { fa: ["", "باب میلم نبود", "معمولی", "خوب", "خیلی خوب", "عالی"], en: ["", "Not for me", "Fine", "Good", "Very good", "Excellent"] };

export function ReviewForm({ productId }: { productId: string }) {
  const lang = useLang();
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(submitReview, {});
  const [rating, setRating] = useState(0);
  if (state.ok)
    return (
      <p role="status" className="panel mt-3 p-4">
        <Say>{state.message}</Say>
      </p>
    );
  return (
    <form action={action} onSubmit={submitWith(action)} noValidate className="panel mt-3 grid gap-4 p-4 md:p-5">
      <h3 className="text-d4">{t("نظرتان را بنویسید", "Write a review")}</h3>
      <FormNote state={state} />
      <input type="hidden" name="productId" value={productId} />
      <fieldset>
        <legend className="mb-1 text-[0.9375rem] font-semibold">{t("امتیاز", "Rating")}</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-sm p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-ring">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <Star aria-hidden className={cn("size-6 text-brand", n <= rating && "fill-primary")} strokeWidth={1.75} />
              <span className="sr-only">{t(`${number(lang, n)} از ۵، ${words.fa[n]}`, `${n} out of 5, ${words.en[n]}`)}</span>
            </label>
          ))}
          <span aria-hidden className="ms-2 text-sm text-muted-foreground">
            {words[lang][rating]}
          </span>
        </div>
        {state.errors?.rating && <p className="mt-1 text-sm text-destructive"><Say>{state.errors.rating}</Say></p>}
      </fieldset>
      <TextField name="title" label={t("عنوان", "Title")} state={state} maxLength={80} />
      <TextField name="body" label={t("نظر شما", "Your review")} state={state} multiline maxLength={1500} />
      <Submit pending={pending} busy={t("در حال فرستادن", "Sending")} className="justify-self-start">
        {t("فرستادن نظر", "Send review")}
      </Submit>
    </form>
  );
}
