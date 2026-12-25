import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/store/contact-form";
import { PageHeader } from "@/components/store/page-header";
import { getSettings } from "@/lib/data/catalog";
import { faq } from "@/lib/faq";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(lang, "/contact", t("تماس", "Contact"), t("دربارهٔ سفارش، یک عسل یا خرید عمده از ما بپرسید.", "Ask about an order, a honey, or stocking Dastranj."));
}

export default async function ContactPage() {
  const lang = await pageLang();
  const t = two(lang);
  const settings = await getSettings();
  const social = [
    { href: settings.instagram, label: t("اینستاگرام", "Instagram") },
    { href: settings.pinterest, label: t("پینترست", "Pinterest") },
    { href: settings.facebook, label: t("فیسبوک", "Facebook") },
  ].filter((s) => s.href);
  return (
    <>
      <PageHeader title={t("برایمان بنویسید", "Write to us")}>
        <p>{t("هر پیام را یک آدم می‌خواند و جواب می‌دهد.", "A person reads everything that comes in, and answers it.")}</p>
      </PageHeader>
      <ContactForm questions={faq(lang, settings).flatMap((g) => g.items)}>
        <section aria-labelledby="direct" className="panel flex items-start gap-4 p-4 md:p-5">
          <span aria-hidden className="tile">
            <Mail />
          </span>
          <div className="min-w-0">
          <h2 id="direct" className="font-bold!">
            {t("یا مستقیم", "Or directly")}
          </h2>
          <a href={`mailto:${settings.contactEmail}`} dir="ltr" className="textlink inline-block py-1 break-all">
            {settings.contactEmail}
          </a>
          {social.length > 0 && (
            <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="textlink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          </div>
        </section>
      </ContactForm>
    </>
  );
}
