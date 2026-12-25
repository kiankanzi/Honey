import { getSettings } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { footerNav, smallPrint } from "@/lib/site";
import { Edge } from "./edge";
import { LangSwitch, Link } from "./lang";
import { Lettering } from "./lettering";
import { Wordmark } from "./logo";
import { NewsletterForm } from "./newsletter-form";
import { Suspense } from "react";

/** Every page ends in the same pool of honey, with the name lying at the bottom of it. */
export async function Footer() {
  const lang = await pageLang();
  const t = two(lang);
  const settings = await getSettings();
  const social = [
    { href: settings.instagram, label: t("اینستاگرام", "Instagram") },
    { href: settings.pinterest, label: t("پینترست", "Pinterest") },
    { href: settings.facebook, label: t("فیسبوک", "Facebook") },
  ].filter((s) => s.href);

  return (
    <footer className="on-honey relative mt-[clamp(2.75rem,8vw,7.5rem)] pb-(--dock-h)">
      <Edge shape="lean" at="top" className="text-background" />
      <div className="shell relative z-10 grid gap-x-16 grid-cols-[minmax(0,1fr)] gap-y-14 pt-8 md:pt-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] xl:gap-x-28">
        <div>
          <h2 className="max-w-[16ch] text-d2">{t("عسل تازه که برسد، اول به شما می‌گوییم", "When new honey comes in, you hear first")}</h2>
          <p className="mt-3 max-w-[46ch] text-lg text-muted-foreground">
            {t("بعضی عسل‌ها سالی یک بار می‌آیند و چند هفته‌ای تمام می‌شوند. تقریباً ماهی یک نامه می‌فرستیم.", "Some honeys come once a year and go within weeks. We write about once a month.")}
          </p>
          <NewsletterForm id="footer-news" className="mt-7 max-w-lg" />
        </div>
        <nav aria-label={t("پایین صفحه", "Footer")} className="grid grid-cols-2 gap-x-6 gap-y-9 max-sm:grid-rows-[auto_1fr] sm:grid-cols-3">
          {footerNav.map((group) => (
            <div key={group.id} className="max-sm:first:row-span-2">
              <h2 className="text-d4">{group.title[lang]}</h2>
              <ul className="mt-2">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block py-1.5 text-base text-muted-foreground transition-colors duration-300 hover:text-foreground">
                      {l.label[lang]}
                    </Link>
                  </li>
                ))}
                {group.id === "help" && (
                  <li>
                    <a href={`mailto:${settings.contactEmail}`} dir="ltr" className="inline-block py-1.5 text-base break-all text-muted-foreground transition-colors duration-300 hover:text-foreground">
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="shell relative z-10 mt-14 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 text-[0.9375rem] text-muted-foreground md:mt-20">
        <ul className="flex flex-wrap gap-x-6">
          {[...smallPrint].map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="inline-block py-1.5 transition-colors duration-300 hover:text-foreground">
                {p.label[lang]}
              </Link>
            </li>
          ))}
          {social.map((s) => (
            <li key={s.label}>
              <a href={s.href} rel="noopener noreferrer" target="_blank" className="inline-block py-1.5 transition-colors duration-300 hover:text-foreground">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <Suspense>
              <LangSwitch className="inline-block py-1.5 transition-colors duration-300 hover:text-foreground" />
            </Suspense>
          </li>
        </ul>
        {settings.sampleNotice && (
          <p className="max-w-[60ch]">
            {t("این فروشگاه هنوز باز نشده. محصولات، قیمت‌ها و نوشته‌ها نمونه‌اند.", "This shop hasn’t opened yet. The products, prices and stories are samples.")}
          </p>
        )}
      </div>

      {/* The name, stretched from one side of the page to the other and half sunk. */}
      <div aria-hidden className="mt-4 overflow-hidden px-[3vw] text-[#c98622]">
        {lang === "fa" ? (
          <Lettering word="hiven" hidden className="-mb-[0.04em] text-[clamp(5rem,14vw,15rem)]" />
        ) : (
          <Wordmark className="-mb-[2vw] h-auto w-full" />
        )}
      </div>
    </footer>
  );
}
