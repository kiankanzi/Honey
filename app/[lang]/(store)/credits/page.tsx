import type { Metadata } from "next";
import { PageHeader } from "@/components/store/page-header";
import { freepikCredits, generated } from "@/lib/credits";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(lang, "/credits", t("منبع عکس‌ها", "Photo credits"), t("عکس‌های این سایت را چه کسانی گرفته‌اند و کدام‌ها ساختهٔ کامپیوترند.", "Who took the photographs on this site, and which pictures were made by computer."));
}

export default async function CreditsPage() {
  const lang = await pageLang();
  const t = two(lang);
  return (
    <>
      <PageHeader title={t("منبع عکس‌ها", "Photo credits")} />
      <div className="shell grid grid-cols-[minmax(0,1fr)] gap-14 pb-16 md:pb-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
        <div className="grid content-start gap-10 text-lg text-muted-foreground">
          <section>
            <h2 className="mb-2 text-d3 text-foreground">{t("ساختهٔ کامپیوتر", "Made by computer")}</h2>
            <p>{t("شیشه‌های هایون شبیه‌سازی سه‌بعدی‌اند و هرکدام به رنگ عسل خودش درآمده. این تصویرها هم با هوش مصنوعی ساخته شده‌اند و نشان می‌دهند هر چیز چه شکلی می‌تواند باشد:", "The HIVEN jars are computer renders, coloured to match each honey. These pictures were generated, and show how things may look:")}</p>
            <ul className="mt-3 grid gap-1.5">
              {generated[lang].map((g) => (
                <li key={g} className="flex gap-3">
                  <span aria-hidden className="mt-[0.7em] size-2 shrink-0 rotate-45 rounded-[14%_50%_50%_50%] bg-honey" />
                  {g}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-d3 text-foreground">{t("از آن‌اسپلش", "From Unsplash")}</h2>
            <p>{t("بقیهٔ عکس‌های طبیعت، کندو و غذا از Unsplash است، با مجوز همان سایت.", "The other landscape, hive and food photographs come from Unsplash, under the Unsplash licence.")}</p>
          </section>
        </div>
        <section aria-labelledby="freepik">
          <h2 id="freepik" className="mb-5 text-d3">
            {t("از فری‌پیک", "From Freepik")}
          </h2>
          {/* The licence asks for these titles and this line as they are. */}
          <ul dir="ltr" lang="en" className="grid gap-4 text-start">
            {freepikCredits.map((c) => (
              <li key={c.href} className="rounded-[1.75rem] bg-milk px-6 py-4">
                <a href={c.href} rel="noopener noreferrer" className="textlink">
                  {c.title}
                </a>
                <span className="mt-1 block text-[0.9375rem] text-muted-foreground">Image by {c.author} on Freepik</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
