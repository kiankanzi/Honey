"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { sendMessage } from "@/lib/actions/contact";
import type { Faq } from "@/lib/faq";
import type { Both } from "@/lib/i18n";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { FaqList } from "./faq-list";
import { FormNote, Submit, submitWith, TextField } from "./form";
import { Link, Say, useLang, useTwo } from "./lang";
import { settle } from "./motion";

/** The topics the server accepts, what helps us answer each one, and which questions (by place in lib/faq.ts) may already answer it. */
const topics: { value: string; label: Both; hint: Both; answers: number[] }[] = [
  { value: "An order", label: { fa: "یک سفارش", en: "An order" }, hint: { fa: "شمارهٔ سفارش را بنویسید. با DR شروع می‌شود.", en: "Include your order number. It starts with DR." }, answers: [2, 6, 4] },
  { value: "A product", label: { fa: "یک محصول", en: "A product" }, hint: { fa: "بگویید کدام عسل، و برای چه می‌خواهیدش.", en: "Tell us which honey, and what you’d like to use it for." }, answers: [7, 8, 9] },
  { value: "Wholesale", label: { fa: "خرید عمده", en: "Wholesale" }, hint: { fa: "از مغازه یا آشپزخانه‌تان بگویید، کجاست و تقریباً چقدر لازم دارید.", en: "Tell us about your shop or kitchen, where it is, and roughly how much you’d need." }, answers: [5, 0] },
  { value: "Something else", label: { fa: "چیز دیگر", en: "Something else" }, hint: { fa: "هرچه هست، به زبان خودتان.", en: "Whatever it is, in your own words." }, answers: [3, 0, 10] },
];

export function ContactForm({ questions, children }: { questions: Faq[]; children: React.ReactNode }) {
  const t = useTwo();
  const [round, setRound] = useState(0);
  const [topic, setTopic] = useState("");
  const now = topics.find((x) => x.value === topic);
  const answers = (now ?? topics[3]).answers.flatMap((i) => questions[i] ?? []);
  return (
    <div className="shell grid grid-cols-[minmax(0,1fr)] items-start gap-x-5 gap-y-10 pb-10 md:pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <Form
        key={round}
        topic={topic}
        hint={now?.hint}
        onTopic={setTopic}
        onAgain={() => {
          setRound(round + 1);
          setTopic("");
        }}
      />
      <div className="held grid grid-cols-[minmax(0,1fr)] content-start gap-5 [--held:27rem]">
        <section aria-labelledby="quick">
          <h2 id="quick" className="mb-3 text-d4">
            {t("شاید جوابش همین‌جا باشد", "It might be one of these")}
          </h2>
          <AnimatePresence initial={false} mode="wait">
            <m.div key={topic} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.45, ease: settle }}>
              <FaqList items={answers} />
            </m.div>
          </AnimatePresence>
          <Link href="/faq" className="textlink mt-3 inline-block py-1">
            {t("همهٔ پرسش‌ها", "All questions and answers")}
          </Link>
        </section>
        {children}
      </div>
    </div>
  );
}

function Form({ topic, hint, onTopic, onAgain }: { topic: string; hint?: Both; onTopic: (t: string) => void; onAgain: () => void }) {
  const lang = useLang();
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  const sheet = "panel p-4 shadow-floating! sm:p-7 md:p-9";
  if (state.ok)
    return (
      <m.div role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: settle }} className={cn(sheet, "on-honey self-start border-transparent! bg-primary!")}>
        <h2 className="text-d2">{t("پیامتان رسید", "Your message is with us")}</h2>
        <p className="mt-2 max-w-[48ch] text-[1.0625rem]">{t("جواب را به ایمیلی که نوشتید می‌فرستیم.", "We’ll reply by email to the address you gave.")}</p>
        <Button size="lg" variant="outline" className="mt-6" onClick={onAgain}>
          {t("نوشتن یک پیام دیگر", "Write another message")}
        </Button>
      </m.div>
    );
  return (
    <form action={action} onSubmit={submitWith(action)} noValidate className={cn(sheet, "relative grid grid-cols-[minmax(0,1fr)] content-start gap-4 sm:grid-cols-2 md:gap-5")}>
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <fieldset className="mb-1 min-w-0 sm:col-span-2" aria-describedby={state.errors?.topic ? "topic-error" : undefined}>
        <legend className="heading mb-3 text-d4">{t("دربارهٔ چیست؟", "What’s it about?")}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {topics.map((x) => (
            <label
              key={x.value}
              className="choice grid h-12 cursor-pointer place-items-center px-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input type="radio" name="topic" value={x.value} checked={topic === x.value} onChange={() => onTopic(x.value)} aria-invalid={state.errors?.topic && !topic ? true : undefined} className="sr-only" />
              {x.label[lang]}
            </label>
          ))}
        </div>
        {state.errors?.topic && !topic && (
          <FieldError id="topic-error" className="mt-2 text-sm">
            <Say>{state.errors.topic}</Say>
          </FieldError>
        )}
      </fieldset>
      <TextField name="name" label={t("نام", "Name")} autoComplete="name" state={state} />
      <TextField name="email" label={t("ایمیل", "Email")} type="email" latin autoComplete="email" state={state} />
      <TextField
        name="body"
        label={t("پیام", "Message")}
        multiline
        rows={8}
        maxLength={3000}
        state={state}
        hint={hint?.[lang] ?? t("موضوع را انتخاب کنید تا بگوییم چه چیزی کمک می‌کند.", "Choose what it’s about and we’ll say what helps.")}
        className="sm:col-span-2"
      />
      <div aria-hidden className="absolute -top-[999rem]">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Submit pending={pending} busy={t("در حال فرستادن", "Sending")} className="mt-1 sm:col-span-2 sm:justify-self-start sm:px-12">
        {t("فرستادن پیام", "Send message")}
      </Submit>
    </form>
  );
}
