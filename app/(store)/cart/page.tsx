import type { Metadata } from "next";
import { CartPage } from "@/components/store/cart-page";
import { PageHeader } from "@/components/store/page-header";
import { getExtras, getSettings } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function Page() {
  const [settings, extras] = await Promise.all([getSettings(), getExtras()]);
  return (
    <div data-own-bar>
      <PageHeader title="Your cart" className="md:pb-8" />
      <CartPage settings={settings} extras={extras} />
    </div>
  );
}
