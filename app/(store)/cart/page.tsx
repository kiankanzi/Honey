import type { Metadata } from "next";
import { CartPage } from "@/components/store/cart-page";
import { PageHeader } from "@/components/store/page-header";
import { getSettings } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function Page() {
  return (
    <>
      <PageHeader title="Your cart" className="md:pb-8" />
      <CartPage settings={await getSettings()} />
    </>
  );
}
