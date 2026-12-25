import type { Metadata } from "next";
import { PageHeader } from "@/components/store/page-header";
import { SavedProducts } from "@/components/store/saved-products";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("پسندیده‌ها", "Wishlist"), robots: { index: false } };
}

export default async function WishlistPage() {
  const lang = await pageLang();
  const t = two(lang);
  const catalog = await getCatalog(lang);
  return (
    <>
      <PageHeader title={t("پسندیده‌ها", "Wishlist")} className="md:pb-12">
        <p>{t("در همین مرورگر می‌ماند، و اگر وارد حساب شوید در حسابتان هم.", "Kept in this browser, and in your account too once you sign in.")}</p>
      </PageHeader>
      <div className="shell pb-16 md:pb-28">
        <SavedProducts products={catalog.map(toCard)} />
      </div>
    </>
  );
}
