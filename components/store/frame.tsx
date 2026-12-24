import { Suspense } from "react";
import { getSettings } from "@/lib/data/catalog";
import { CartPanel } from "./cart-panel";
import { Footer } from "./footer";
import { Header } from "./header";
import { WishlistSync } from "./wishlist-sync";

/** The shop's header, footer and cart around a page. Shared by its layout and the 404 page. */
export async function StoreFrame({ children }: { children: React.ReactNode }) {
  const { freeOverCents } = await getSettings();
  return (
    <>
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
      <CartPanel freeOverCents={freeOverCents} />
      <Suspense>
        <WishlistSync />
      </Suspense>
    </>
  );
}
