"use client";

import { AnimatePresence, motion } from "motion/react";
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
  { value: "An order", label: { fa: "یک سفارش", en: "An order" }, hint: { fa: "شمارهٔ سفارش را بنویسید. با HV شروع می‌شود.", en: "Include your order number. It starts with HV." }, answers: [2, 6, 4] },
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
    <div className="shell grid grid-cols-[minmax(0,1fr)] gap-x-20 gap-y-16 pb-16 md:pb-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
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
      <div className="grid content-start gap-12 lg:pt-4">
        <section aria-labelledby="quick">
          <h2 id="quick" className="mb-4 text-d3">
            {t("شاید جوابش همین‌جا باشد", "It might be one of these")}
          </h2>
          <AnimatePresence initial={false} mode="wait">
            <motion.div key={topic} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.45, ease: settle }}>
              <FaqList items={answers} />
            </motion.div>
          </AnimatePresence>
          <Link href="/faq" className="textlink mt-5 inline-block py-1">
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
  const sheet = "rounded-[3rem_3rem_3rem_9rem] bg-milk p-6 sm:p-9 md:p-12";
  if (state.ok)
    return (
      <motion.div role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: settle }} className={cn(sheet, "self-start bg-honey pb-16")}>
        <h2 className="text-d1">{t("پیامتان رسید", "Your message is with us")}</h2>
        <p className="mt-3 max-w-[48ch] text-lg">{t("جواب را به ایمیلی که نوشتید می‌فرستیم.", "We’ll reply by email to the address you gave.")}</p>
        <Button size="lg" className="mt-8" onClick={onAgain}>
          {t("نوشتن یک پیام دیگر", "Write another message")}
        </Button>
      </motion.div>
    );
  return (
    <form action={action} onSubmit={submitWith(action)} noValidate className={cn(sheet, "relative grid grid-cols-[minmax(0,1fr)] content-start gap-5 sm:grid-cols-2")}>
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <fieldset className="mb-3 min-w-0 sm:col-span-2" aria-describedby={state.errors?.topic ? "topic-error" : undefined}>
        <legend className="mb-3 heading text-d3">{t("دربارهٔ چیست؟", "What’s it about?")}</legend>
        <div className="flex flex-wrap gap-2">
          {topics.map((x) => (
            <label
              key={x.value}
              className="grid h-12 cursor-pointer place-items-center rounded-full bg-muted px-5.5 transition-colors duration-300 hover:bg-wax has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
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
      <Submit pending={pending} busy={t("در حال فرستادن", "Sending")} className="mt-1 sm:col-span-2 sm:justify-self-end sm:px-12">
        {t("فرستادن پیام", "Send message")}
      </Submit>
    </form>
  );
}
