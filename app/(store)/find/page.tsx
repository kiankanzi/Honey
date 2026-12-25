import type { Metadata } from "next";
import { Suspense } from "react";
import { FindPage } from "@/components/store/find-page";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { getCatalog } from "@/lib/data/catalog";
import { getFinderHoneys } from "@/lib/data/finder";
import { harvestOf } from "@/lib/honey";

export const metadata: Metadata = {
  title: "Find your honey",
  description: "Say what it’s for, how it should taste and whether it should pour. We’ll put our honeys in order for you.",
  alternates: { canonical: "/find" },
};

export default function Page(props: PageProps<"/find">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Finder searchParams={props.searchParams} />
    </Suspense>
  );
}

/** Waits for the address so a shared result arrives already answered. */
async function Finder({ searchParams }: Pick<PageProps<"/find">, "searchParams">) {
  await searchParams;
  const [honeys, catalog] = await Promise.all([getFinderHoneys(), getCatalog()]);
  const harvest = Object.fromEntries(catalog.map((p) => [p.slug, harvestOf(p.origin)?.label ?? (/\bblended\b/i.test(p.origin) ? "Blended after harvest" : "")]));
  return <FindPage honeys={honeys} harvest={harvest} />;
}
