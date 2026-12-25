import type { Metadata } from "next";
import { FaqBrowser } from "@/components/store/faq-browser";
import { PageHeader } from "@/components/store/page-header";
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
      <PageHeader title="Questions and answers" className="pb-6 md:pt-12 md:pb-8" />
      <div className="shell pb-20 md:pb-28">
        <FaqBrowser groups={groups} />
      </div>
    </>
  );
}
