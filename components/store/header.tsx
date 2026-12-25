import Link from "next/link";
import { Heart, User } from "lucide-react";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getCatalog, getCategories } from "@/lib/data/catalog";
import { cutoutFor, gradeFor, shortName } from "@/lib/honey";
import { money } from "@/lib/format";
import { CartButton } from "./cart-panel";
import { HeaderBar } from "./header-bar";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks, type ShopPanelData } from "./nav-links";
import { SearchPanel } from "./search-panel";

export async function Header() {
  const [catalog, categories] = await Promise.all([getCatalog(), getCategories()]);
  const panel: ShopPanelData = {
    total: catalog.length,
    jars: catalog
      .filter((p) => p.pfund != null && cutoutFor(p.slug))
      .sort((a, b) => a.pfund! - b.pfund!)
      .map((p) => ({
        slug: p.slug,
        name: shortName(p.name),
        image: cutoutFor(p.slug)!,
        grade: gradeFor(p.pfund!).name,
        price: p.inStock ? `From ${money(p.fromCents)}` : "Sold out",
      })),
    categories: categories
      .filter((c) => c.count > 0)
      .map(({ slug, name, description, count }) => ({ slug, name, description, count })),
  };
  return (
    <HeaderBar>
      <div className="shell grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center lg:grid-cols-[auto_1fr_auto] lg:gap-8">
        <div className="flex items-center lg:hidden">
          <MobileMenu />
        </div>
        <Link href="/" aria-label="HIVEN, home" className="-mx-2 px-2 py-3">
          <Logo className="h-[1.125rem] w-auto lg:h-[1.375rem]" />
        </Link>
        <nav aria-label="Main" className="hidden justify-self-center lg:block">
          <Suspense fallback={<NavLinks panel={panel} path={null} />}>
            <NavLinks panel={panel} />
          </Suspense>
        </nav>
        <div className="flex items-center justify-end">
          <SearchPanel />
          <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
            <Link href="/wishlist" aria-label="Wishlist">
              <Heart strokeWidth={1.5} />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
            <Link href="/account" aria-label="Account">
              <User strokeWidth={1.5} />
            </Link>
          </Button>
          <CartButton />
        </div>
      </div>
    </HeaderBar>
  );
}
