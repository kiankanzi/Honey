import type { Metadata } from "next";
import { CartPage } from "@/components/store/cart-page";
import { getExtras, getSettings } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("سبد خرید", "Your cart"), robots: { index: false } };
}

export default async function Page() {
  const [settings, extras] = await Promise.all([getSettings(), getExtras(await pageLang())]);
  return (
    <div data-own-bar>
      <CartPage settings={settings} extras={extras} />
    </div>
  );
}
