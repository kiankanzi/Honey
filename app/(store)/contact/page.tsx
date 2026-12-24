import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/store/contact-form";
import { FaqList } from "@/components/store/faq-list";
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
  const all = faq(settings).flatMap((g) => g.items);
  const preview = all.filter((f) => ["What does shipping cost?", "How do I pay?", "My honey has gone solid. Is it still good?", "What if a jar arrives broken?"].includes(f.q));
  const social = [
    { href: settings.instagram, label: "Instagram" },
    { href: settings.pinterest, label: "Pinterest" },
    { href: settings.facebook, label: "Facebook" },
  ].filter((s) => s.href);
  return (
    <>
      <PageHeader title="Get in touch">
        <p>A person reads everything that comes in.</p>
      </PageHeader>
      <div className="shell grid gap-x-20 gap-y-14 pb-20 md:pb-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ContactForm />
        <div className="grid content-start gap-12">
          <section aria-labelledby="direct" className="rounded-lg bg-ivory p-6 md:p-8">
            <h2 id="direct" className="text-d4">
              Write directly
            </h2>
            <a href={`mailto:${settings.contactEmail}`} className="textlink mt-3 inline-block text-lg break-all">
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
          <section aria-labelledby="quick">
            <h2 id="quick" className="mb-4 text-d4">
              It might be one of these
            </h2>
            <FaqList items={preview} />
            <Link href="/faq" className="textlink mt-5 inline-block">
              All questions and answers
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
