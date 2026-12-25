import { Suspense } from "react";
import { getExtras, getSettings } from "@/lib/data/catalog";
import { CartNotice, CartPanel } from "./cart-panel";
import { Dock } from "./dock";
import { Footer } from "./footer";
import { Header } from "./header";
import { Motion } from "./motion";
import { WishlistSync } from "./wishlist-sync";

/** The shop's header, footer and cart around a page. Shared by its layout and the 404 page. */
export async function StoreFrame({ children }: { children: React.ReactNode }) {
  const [{ freeOverCents }, extras] = await Promise.all([getSettings(), getExtras()]);
  return (
    <Motion>
      <a
        href="#main"
        className="fixed start-4 top-4 z-[60] -translate-y-24 rounded-md bg-forest px-4 py-2.5 text-cream focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <Suspense>
        <Dock />
      </Suspense>
      <CartPanel freeOverCents={freeOverCents} extras={extras} />
      <CartNotice freeOverCents={freeOverCents} />
      <Suspense>
        <WishlistSync />
      </Suspense>
    </Motion>
  );
}
