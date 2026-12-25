import { Mail } from "lucide-react";
import { Suspense } from "react";
import { getSettings } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { footerNav, maker, smallPrint } from "@/lib/site";
import { LangSwitch, Link } from "./lang";
import { Logo } from "./logo";
import { NewsBanner, NewsBannerHere } from "./news-banner";

/** One card filled with honey, and then a plain white footer. */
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
    <footer className="mt-auto pb-(--dock-h)">
      <Suspense fallback={<NewsBanner />}>
        <NewsBannerHere />
      </Suspense>

      {/* The heights are close to the real ones, so the End key lands at the end. */}
      <div className="later border-t bg-card [--later:63rem] sm:[--later:52rem] lg:[--later:35rem]">
        <div className="shell grid gap-x-16 gap-y-10 py-12 md:py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div>
            <Logo lang={lang} className="text-2xl" />
            <p className="mt-4 max-w-[40ch] text-muted-foreground">{t("عسل خام، شانهٔ عسل و فراورده‌های کندو؛ هر عسل با گل و رنگ خودش.", "Raw honey, honeycomb and hive goods. Each honey keeps its own flower and its own colour.")}</p>
            <a href={`mailto:${settings.contactEmail}`} className="mt-6 inline-flex max-w-full items-center gap-3.5 rounded-2xl border border-border bg-card p-3 pe-5 shadow-lying transition-[border-color,box-shadow] duration-300 ease-settle hover:border-edge hover:shadow-floating">
              <span className="tile">
                <Mail aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block font-bold">{t("برایمان بنویسید", "Write to us")}</span>
                <span dir="ltr" className="block text-sm break-all text-muted-foreground">
                  {settings.contactEmail}
                </span>
              </span>
            </a>
          </div>
          <nav aria-label={t("پایین صفحه", "Footer")} className="grid grid-cols-2 gap-x-6 gap-y-9 max-sm:grid-rows-[auto_1fr] sm:grid-cols-3">
            {footerNav.map((group) => (
              <div key={group.id} className="max-sm:first:row-span-2">
                <h2 className="text-base">{group.title[lang]}</h2>
                <ul className="mt-2">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-block py-1.5 text-[0.9375rem] text-muted-foreground transition-colors duration-300 hover:text-brand">
                        {l.label[lang]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="shell">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t py-6 text-sm text-muted-foreground">
            <ul className="flex flex-wrap gap-x-5">
              {smallPrint.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="inline-block py-1.5 transition-colors duration-300 hover:text-brand">
                    {p.label[lang]}
                  </Link>
                </li>
              ))}
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} rel="noopener noreferrer" target="_blank" className="inline-block py-1.5 transition-colors duration-300 hover:text-brand">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <Suspense>
                  <LangSwitch className="inline-block py-1.5 transition-colors duration-300 hover:text-brand" />
                </Suspense>
              </li>
            </ul>
            {settings.sampleNotice && (
              <p className="max-w-[60ch]">{t("این فروشگاه هنوز باز نشده. محصولات، قیمت‌ها و نوشته‌ها نمونه‌اند.", "This shop hasn’t opened yet. The products, prices and stories are samples.")}</p>
            )}
          </div>
          <p className="border-t py-4 text-center text-sm text-muted-foreground">
            {maker.by[lang]}{" "}
            <a href={maker.href} target="_blank" rel="noopener" dir="ltr" className="inline-block py-1.5 font-bold text-brand underline decoration-edge underline-offset-4 transition-colors duration-300 hover:decoration-current">
              {maker.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
