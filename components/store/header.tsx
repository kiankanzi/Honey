import { Heart, User } from "lucide-react";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getCatalog, getCategories } from "@/lib/data/catalog";
import { money } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { CartButton } from "./cart-panel";
import { HeaderBar } from "./header-bar";
import { LangSwitch, Link } from "./lang";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks, type ShopPanelData } from "./nav-links";
import { SearchPanel } from "./search-panel";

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
        image: cutoutFor(p.slug)!,
        price: p.inStock ? t(`از ${money(lang, p.from)}`, `From ${money(lang, p.from)}`) : t("تمام شده", "Sold out"),
      })),
    categories: categories.filter((c) => c.count > 0).map(({ slug, name, count }) => ({ slug, name, count })),
  };
  return (
    <HeaderBar>
      <div className="shell relative grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center lg:gap-6 ltr:lg:grid-cols-[auto_1fr_auto]">
        <div className="flex items-center lg:hidden">
          <Suspense>
            <MobileMenu />
          </Suspense>
        </div>
        <Link href="/" aria-label={t("هایون، صفحهٔ اصلی", "HIVEN, home")} className="-mx-2 px-2 py-2 lg:justify-self-start">
          <Logo lang={lang} className="text-[1.625rem] lg:text-[2rem]" />
        </Link>
        <nav aria-label={t("اصلی", "Main")} className="hidden lg:block ltr:justify-self-start">
          <Suspense fallback={<NavLinks panel={panel} path={null} />}>
            <NavLinks panel={panel} />
          </Suspense>
        </nav>
        <div className="flex items-center justify-end">
          <Suspense>
            <LangSwitch className="me-1 hidden rounded-full px-3 py-2 text-[0.9375rem] transition-colors duration-300 hover:bg-[color-mix(in_srgb,currentColor_10%,transparent)] lg:block" />
          </Suspense>
          <SearchPanel />
          <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
            <Link href="/wishlist" aria-label={t("پسندیده‌ها", "Wishlist")}>
              <Heart strokeWidth={1.5} />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
            <Link href="/account" aria-label={t("حساب شما", "Account")}>
              <User strokeWidth={1.5} />
            </Link>
          </Button>
          <CartButton />
        </div>
      </div>
    </HeaderBar>
  );
}
