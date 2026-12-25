"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { sendMessage } from "@/lib/actions/contact";
import type { Faq } from "@/lib/faq";
import type { FormState } from "@/lib/validation";
import { FaqList } from "./faq-list";
import { FormNote, Submit, submitWith, TextField } from "./form";

/** The topics the server accepts, with what helps us answer each one. */
const topics = [
  { value: "An order", hint: "Include your order number. It starts with HV.", answers: ["Can I change or cancel an order?", "What if a jar arrives broken?", "How long does it take?"] },
  { value: "A product", hint: "Tell us which honey, and what you’d like to use it for.", answers: ["My honey has gone solid. Is it still good?", "How should I store it?", "Who shouldn’t eat it?", "Who shouldn't eat it?"] },
  { value: "Wholesale", hint: "Tell us about your shop or kitchen, where it is, and roughly how much you’d need.", answers: ["Where do you ship?", "How do I pay?"] },
  { value: "Something else", hint: "Whatever it is, in your own words.", answers: ["What does shipping cost?", "How do I pay?", "What does the colour scale mean?"] },
];

export function ContactForm({ questions, children }: { questions: Faq[]; children: React.ReactNode }) {
  const [round, setRound] = useState(0);
  const [topic, setTopic] = useState("");
  const now = topics.find((t) => t.value === topic);
  const answers = questions.filter((f) => (now ?? topics[3]).answers.includes(f.q));
  return (
    <div className="shell grid gap-x-20 gap-y-14 pb-20 md:pb-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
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
      <div className="grid content-start gap-10">
        <section aria-labelledby="quick">
          <h2 id="quick" className="mb-3 text-d3">
            It might be one of these
          </h2>
          <AnimatePresence initial={false} mode="wait">
            <motion.div key={topic} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.25 }}>
              <FaqList items={answers} />
            </motion.div>
          </AnimatePresence>
          <Link href="/faq" className="textlink mt-5 inline-block py-1">
            All questions and answers
          </Link>
        </section>
        {children}
      </div>
    </div>
  );
}

function Form({ topic, hint, onTopic, onAgain }: { topic: string; hint?: string; onTopic: (t: string) => void; onAgain: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  if (state.ok)
    return (
      <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="self-start rounded-2xl bg-gold/25 p-7 md:p-10">
        <h2 className="text-d2">Your message is with us</h2>
        <p className="mt-3 max-w-[48ch] text-lg">We&rsquo;ll reply by email to the address you gave.</p>
        <Button className="mt-7" onClick={onAgain}>
          Write another message
        </Button>
      </motion.div>
    );
  return (
    <form action={action} onSubmit={submitWith(action)} noValidate className="grid content-start gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <fieldset className="sm:col-span-2" aria-describedby={state.errors?.topic ? "topic-error" : undefined}>
        <legend className="mb-3 text-d3 font-heading">What&rsquo;s it about?</legend>
        <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
          {topics.map((t) => (
            <label
              key={t.value}
              className="grid min-h-14 cursor-pointer place-items-center rounded-xl border border-input bg-card px-3 text-center font-medium transition-colors duration-200 hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="topic"
                value={t.value}
                checked={topic === t.value}
                onChange={() => onTopic(t.value)}
                aria-invalid={state.errors?.topic && !topic ? true : undefined}
                className="sr-only"
              />
              {t.value}
            </label>
          ))}
        </div>
        {state.errors?.topic && !topic && (
          <FieldError id="topic-error" className="mt-2 text-sm">
            {state.errors.topic}
          </FieldError>
        )}
      </fieldset>
      <TextField name="name" label="Name" autoComplete="name" state={state} />
      <TextField name="email" label="Email" type="email" autoComplete="email" state={state} />
      <TextField name="body" label="Message" multiline rows={7} maxLength={3000} state={state} hint={hint ?? "Choose what it’s about and we’ll say what helps."} className="sm:col-span-2" />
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
