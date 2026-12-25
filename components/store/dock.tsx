"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CookingPot, Droplet, Heart, LayoutGrid, User } from "lucide-react";
import { motion } from "motion/react";
import { useWishlist } from "@/lib/wishlist";
import { cn } from "@/lib/utils";

const items = [
  { href: "/shop", label: "Shop", icon: LayoutGrid },
  { href: "/find", label: "Find yours", icon: Droplet },
  { href: "/recipes", label: "Recipes", icon: CookingPot },
  { href: "/wishlist", label: "Saved", icon: Heart },
  { href: "/account", label: "Account", icon: User },
];

/** The phone's main menu, where a thumb can reach it. */
export function Dock() {
  const path = usePathname();
  const saved = useWishlist().length;
  return (
    <nav
      data-dock
      aria-label="Shortcuts"
      style={{ viewTransitionName: "site-dock" }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-charcoal/12 bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid h-15 max-w-xl grid-cols-5">
        {items.map(({ href, label, icon: Icon }) => {
          const on = path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn("flex h-full flex-col items-center justify-center gap-0.5 text-xs", on ? "font-medium" : "text-olive-ink")}
              >
                <span className="relative grid h-7 w-13 place-items-center">
                  {on && (
                    <motion.span
                      layoutId="dock-pill"
                      aria-hidden
                      transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}
                      className="absolute inset-0 rounded-full bg-gold/35"
                    />
                  )}
                  <Icon className={cn("relative size-5", href === "/wishlist" && saved > 0 && "fill-current")} strokeWidth={1.5} aria-hidden />
                </span>
                {label}
                {href === "/wishlist" && saved > 0 && <span className="sr-only">, {saved}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
