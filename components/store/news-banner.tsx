"use client";

import { cn } from "@/lib/utils";
import { usePath, useTwo } from "./lang";
import { NewsletterForm } from "./newsletter-form";

/** The card every page ends on. Large and centred on the home page, one short row everywhere else. */
export function NewsBanner({ large }: { large?: boolean }) {
  const t = useTwo();
  return (
    <section aria-labelledby="news" className={cn("later shell", large ? "pt-8 pb-14 [--later:28rem] md:pt-10 md:pb-20 md:[--later:35rem]" : "pt-4 pb-10 [--later:18rem] md:pt-6 md:pb-14 lg:[--later:15rem]")}>
      <div className={cn("on-honey comb relative isolate overflow-hidden rounded-3xl shadow-floating [--comb-ink:rgb(255_255_255/0.4)]", large ? "px-5 py-12 text-center md:rounded-4xl md:py-20" : "grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-5 p-5 md:px-9 md:py-8 lg:grid-cols-[minmax(0,1fr)_26rem]")}>
        <div>
          <h2 id="news" className={large ? "mx-auto max-w-[24ch] text-d1" : "text-d3"}>
            {t("عسل تازه که برسد، اول به شما می‌گوییم", "When new honey comes in, you hear first")}
          </h2>
          <p className={cn("text-pretty", large ? "mx-auto mt-3 max-w-[52ch] text-[1.0625rem]" : "mt-1.5 max-w-[56ch] max-sm:text-[0.9375rem]")}>
            {t("بعضی عسل‌ها سالی یک بار می‌آیند و چند هفته‌ای تمام می‌شوند. تقریباً ماهی یک نامه می‌فرستیم.", "Some honeys come once a year and go within weeks. We write about once a month.")}
          </p>
        </div>
        <NewsletterForm id="footer-news" className={cn(large && "mx-auto mt-7 max-w-md")} />
      </div>
    </section>
  );
}

/** Pages where someone is in the middle of something. */
const busy = /^\/(cart|checkout|order|sign-in|register|account)(\/|$)/;

export function NewsBannerHere() {
  const path = usePath();
  if (busy.test(path)) return <div className="h-6 md:h-10" />;
  return <NewsBanner large={path === "/"} />;
}
