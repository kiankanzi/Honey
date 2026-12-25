import { Heart, User } from "lucide-react";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getCatalog, getCategories } from "@/lib/data/catalog";
import { money } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { CartButton } from "./cart-panel";
import { LangSwitch, Link } from "./lang";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks, type ShopPanelData } from "./nav-links";
import { SearchPanel } from "./search-panel";

/** One white card that floats over the page and stays there: name, places to go, search and the cart. */
export async function Header() {
  const lang = await pageLang();
  const t = two(lang);
  const [catalog, categories] = await Promise.all([getCatalog(lang), getCategories(lang)]);
  const panel: ShopPanelData = {
    total: catalog.length,
    jars: catalog
      .filter((p) => p.pfund != null && cutoutFor(p.slug))
      .sort((a, b) => a.pfund! - b.pfund!)
      .map((p) => ({
        slug: p.slug,
        name: p.short,
        pfund: p.pfund,
        image: cutoutFor(p.slug)!,
        price: p.inStock ? t(`از ${money(lang, p.from)}`, `From ${money(lang, p.from)}`) : t("تمام شده", "Sold out"),
      })),
    categories: categories.filter((c) => c.count > 0).map(({ slug, name, count }) => ({ slug, name, count })),
  };
  return (
    <header data-site-header style={{ viewTransitionName: "site-header" }} className="sticky top-3 z-40 mt-3">
      <div className="shell max-md:px-3">
        <div className="relative flex h-16 items-center justify-between gap-2 rounded-2xl border border-border bg-card ps-3 pe-2.5 shadow-lying lg:ps-4">
          <Link href="/" aria-label={t("دسترنج، صفحهٔ اصلی", "Dastranj, home")} className="rounded-md p-1 pe-2">
            <Logo lang={lang} />
          </Link>
          <nav aria-label={t("اصلی", "Main")} className="hidden lg:block">
            <Suspense fallback={<NavLinks panel={panel} path={null} />}>
              <NavLinks panel={panel} />
            </Suspense>
          </nav>
          <div className="flex items-center gap-0.5">
            <SearchPanel />
            <Suspense>
              <LangSwitch className="hidden h-11 items-center rounded-md px-2.5 text-[0.9375rem] font-semibold transition-colors duration-300 hover:bg-secondary lg:flex" />
            </Suspense>
            <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
              <Link href="/wishlist" aria-label={t("پسندیده‌ها", "Wishlist")}>
                <Heart strokeWidth={1.75} />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
              <Link href="/account" aria-label={t("حساب شما", "Account")}>
                <User strokeWidth={1.75} />
              </Link>
            </Button>
            <CartButton />
            <Suspense>
              <MobileMenu />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  );
}
