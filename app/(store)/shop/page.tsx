import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/store/page-header";
import { ShopBrowser } from "@/components/store/shop-browser";
import { ShopSkeleton } from "@/components/store/skeletons";
import { toCard } from "@/lib/card";
import { getCatalog, getCategories } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Shop honey and hive goods",
  description: "Raw honey, floral honey, honeycomb, bee products and gift sets. Filter by category, colour and price.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <>
      <PageHeader title="The shop" className="pb-4! md:pt-10">
        <p>Every honey we carry, along with the comb, pollen and propolis that come from the same hives.</p>
      </PageHeader>
      <Suspense fallback={<ShopSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

/** Waits for the address so a filtered link arrives already filtered. */
async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  await searchParams;
  const [catalog, categories] = await Promise.all([getCatalog(), getCategories()]);
  return <ShopBrowser products={catalog.map(toCard)} categories={categories} />;
}
