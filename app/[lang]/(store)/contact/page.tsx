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
  return pageMeta(lang, "/contact", t("تماس", "Contact"), t("دربارهٔ سفارش، یک عسل یا خرید عمده از ما بپرسید.", "Ask about an order, a honey, or stocking HIVEN."));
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
      <PageHeader title={t("برایمان بنویسید", "Write to us")} className="md:pb-14">
        <p>{t("هر پیام را یک آدم می‌خواند و جواب می‌دهد.", "A person reads everything that comes in, and answers it.")}</p>
      </PageHeader>
      <ContactForm questions={faq(lang, settings).flatMap((g) => g.items)}>
        <section aria-labelledby="direct">
          <h2 id="direct" className="text-d3">
            {t("یا مستقیم", "Or directly")}
          </h2>
          <a href={`mailto:${settings.contactEmail}`} dir="ltr" className="textlink mt-2 inline-block py-1 text-lg break-all">
            {settings.contactEmail}
          </a>
          {social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-6">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="textlink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </ContactForm>
    </>
  );
}
