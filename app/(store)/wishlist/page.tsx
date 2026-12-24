import type { Metadata } from "next";
import { PageHeader } from "@/components/store/page-header";
import { SavedProducts } from "@/components/store/saved-products";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default async function WishlistPage() {
  const catalog = await getCatalog();
  return (
    <>
      <PageHeader title="Wishlist">
        <p>Kept in this browser, and in your account too once you sign in.</p>
      </PageHeader>
      <div className="shell pb-20 md:pb-28">
        <SavedProducts products={catalog.map(toCard)} />
      </div>
    </>
  );
}
