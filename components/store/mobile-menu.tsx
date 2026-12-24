"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { mainNav } from "@/lib/site";

const more = [
  { href: "/gift-sets", label: "Gift sets" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/account", label: "Account" },
  { href: "/faq", label: "Questions" },
  { href: "/shipping-returns", label: "Shipping and returns" },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ms-3 lg:hidden" aria-label="Open menu">
          <Menu strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(24rem,88vw)] gap-0 overflow-y-auto p-0" aria-describedby={undefined}>
        <SheetHeader className="h-16 justify-center border-b px-5">
          <SheetTitle className="font-sans text-base font-medium">Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="px-5 py-6">
          <ul className="grid gap-1">
            {mainNav.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block py-2 font-heading text-[1.75rem] leading-tight">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 grid border-t pt-4">
            {more.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block py-2.5 text-base text-muted-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
