import Link from "next/link";
import { getSettings } from "@/lib/data/catalog";
import { footerNav } from "@/lib/site";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

const policies = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/shipping-returns", label: "Shipping and returns" },
  { href: "/credits", label: "Photo credits" },
];

export async function Footer() {
  const settings = await getSettings();
  const social = [
    { href: settings.instagram, label: "Instagram" },
    { href: settings.pinterest, label: "Pinterest" },
    { href: settings.facebook, label: "Facebook" },
  ].filter((s) => s.href);

  return (
    <footer className="on-forest pb-(--dock-h)">
      <div className="shell grid gap-12 pt-14 pb-10 md:pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <p data-footer-line className="hidden max-w-[14ch] font-heading text-d2">
          Raw honey, kept separate
        </p>
        <div data-footer-letter className="max-w-md">
          <h2 className="text-d3">A letter when the honey changes</h2>
          <p className="mt-3 text-muted-foreground">
            New batches, seasonal boxes and the odd recipe. About once a month.
          </p>
          <NewsletterForm id="footer-news" className="mt-6" />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 max-sm:grid-rows-[auto_1fr] sm:grid-cols-3">
          {footerNav.map((group) => (
            <div key={group.title} className="max-sm:first:row-span-2">
              <h2 className="font-sans text-[0.9375rem] font-medium">{group.title}</h2>
              <ul className="mt-3">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block py-1.5 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground">
                      {l.label}
                    </Link>
                  </li>
                ))}
                {group.title === "Help" && (
                  <li>
                    <a href={`mailto:${settings.contactEmail}`} className="inline-block py-1.5 text-[0.9375rem] break-all text-muted-foreground transition-colors hover:text-foreground">
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          ))}
          {social.length > 0 && (
            <ul className="col-span-full flex flex-wrap gap-6 border-t pt-6">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} rel="noopener noreferrer" target="_blank" className="textlink text-[0.9375rem]">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </nav>
      </div>
      <div className="shell pb-10">
        <div className="flex flex-col gap-6 border-t pt-8 md:flex-row md:items-end md:justify-between">
          <Logo className="h-7 w-auto self-start md:h-9" />
          <div className="text-sm text-muted-foreground md:text-end">
            <ul className="flex flex-wrap gap-x-5 md:justify-end">
              {policies.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="inline-block py-1.5 transition-colors hover:text-foreground">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
            {settings.sampleNotice && (
              <p className="mt-1.5">
                This shop is showing a sample catalogue. Products, prices and stories are placeholders until it opens.
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
