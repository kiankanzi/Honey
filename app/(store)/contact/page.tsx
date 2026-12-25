import type { Metadata } from "next";
import { ContactForm } from "@/components/store/contact-form";
import { PageHeader } from "@/components/store/page-header";
import { getSettings } from "@/lib/data/catalog";
import { faq } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about an order, a honey, or stocking HIVEN.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const social = [
    { href: settings.instagram, label: "Instagram" },
    { href: settings.pinterest, label: "Pinterest" },
    { href: settings.facebook, label: "Facebook" },
  ].filter((s) => s.href);
  return (
    <>
      <PageHeader title="Get in touch" className="pb-7 md:pt-12 md:pb-10">
        <p>A person reads everything that comes in.</p>
      </PageHeader>
      <ContactForm questions={faq(settings).flatMap((g) => g.items)}>
        <section aria-labelledby="direct" className="rounded-2xl bg-ivory p-6 md:p-7">
          <h2 id="direct" className="text-d4">
            Write directly
          </h2>
          <a href={`mailto:${settings.contactEmail}`} className="textlink mt-2 inline-block py-1 text-lg break-all">
            {settings.contactEmail}
          </a>
          {social.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-5 border-t border-charcoal/15 pt-5">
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
