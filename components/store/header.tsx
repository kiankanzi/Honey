import Link from "next/link";
import { Heart, User } from "lucide-react";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { CartButton } from "./cart-panel";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks, NavList } from "./nav-links";
import { SearchPanel } from "./search-panel";

export function Header() {
  return (
    <header
      data-site-header
      className="sticky top-0 z-40 border-b bg-background text-foreground transition-colors duration-200"
    >
      <div className="shell grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-20">
        <div className="flex items-center">
          <MobileMenu />
          <nav aria-label="Main" className="hidden lg:block">
            <Suspense fallback={<NavList />}>
              <NavLinks />
            </Suspense>
          </nav>
        </div>
        <Link href="/" aria-label="HIVEN, home" className="px-2 py-3">
          <Logo className="h-[1.125rem] w-auto lg:h-[1.375rem]" />
        </Link>
        <div className="flex items-center justify-end">
          <SearchPanel />
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/wishlist" aria-label="Wishlist">
              <Heart strokeWidth={1.5} />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/account" aria-label="Account">
              <User strokeWidth={1.5} />
            </Link>
          </Button>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
