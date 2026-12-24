import type { Metadata } from "next";
import { PageHeader } from "@/components/store/page-header";
import { freepikCredits } from "@/lib/credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took the photographs on this site.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  return (
    <>
      <PageHeader title="Photo credits" />
      <div className="shell grid max-w-none gap-12 pb-20 md:pb-28 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-20">
        <section aria-labelledby="freepik">
          <h2 id="freepik" className="mb-4 text-d3">
            From Freepik
          </h2>
          <ul className="border-t">
            {freepikCredits.map((c) => (
              <li key={c.href} className="flex flex-col gap-x-8 border-b py-3.5 sm:flex-row sm:justify-between">
                <a href={c.href} rel="noopener noreferrer" className="underline decoration-1 underline-offset-4">
                  {c.title}
                </a>
                <span className="shrink-0 text-muted-foreground">Image by {c.author} on Freepik</span>
              </li>
            ))}
          </ul>
        </section>
        <div className="grid content-start gap-8 text-muted-foreground">
          <section>
            <h2 className="mb-2 text-d4 text-foreground">From Unsplash</h2>
            <p>The other landscape, hive and food photographs come from Unsplash, under the Unsplash licence.</p>
          </section>
          <section>
            <h2 className="mb-2 text-d4 text-foreground">Jars and boxes</h2>
            <p>
              The HIVEN jars are computer renders, coloured to match each honey. The gift box and the propolis bottle are
              generated illustrations of how they may look.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
