import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/store/faq-list";
import { PageHeader } from "@/components/store/page-header";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/data/catalog";
import { faq } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "Answers about ordering, shipping, storing honey, and who shouldn't eat it.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const groups = faq(await getSettings());
  return (
    <>
      <PageHeader title="Questions and answers" />
      <div className="shell grid gap-14 pb-20 md:gap-20 md:pb-28">
        {groups.map((g) => (
          <section key={g.title} className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 className="text-d3">{g.title}</h2>
            <FaqList items={g.items} />
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t pt-8">
          <p className="text-lg">Didn&rsquo;t find it?</p>
          <Button asChild variant="outline">
            <Link href="/contact">Write to us</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
