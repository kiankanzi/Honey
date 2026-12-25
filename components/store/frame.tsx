import { Suspense } from "react";
import { getExtras, getSettings } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { CartNotice, CartPanel } from "./cart-panel";
import { Dock } from "./dock";
import { Footer } from "./footer";
import { Header } from "./header";
import { Motion } from "./motion";
import { Reveals } from "./reveals";
import { WishlistSync } from "./wishlist-sync";

/** The shop's header, footer and cart around a page. Shared by its layout and the 404 page. */
export async function StoreFrame({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  const [{ freeOver }, extras] = await Promise.all([getSettings(), getExtras(lang)]);
  return (
    <Motion>
      <a
        href="#main"
        className="fixed start-4 top-4 z-[60] -translate-y-24 rounded-full bg-primary px-5 py-2.5 text-primary-foreground focus:translate-y-0"
      >
        {two(lang)("رفتن به متن", "Skip to content")}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        {children}
      </main>
      <Footer />
      <Suspense>
        <Dock />
      </Suspense>
      <CartPanel freeOver={freeOver} extras={extras} />
      <CartNotice freeOver={freeOver} />
      <Reveals />
      <Suspense>
        <WishlistSync />
      </Suspense>
    </Motion>
  );
}
