"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { mainNav } from "@/lib/site";
import { settle } from "./motion";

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
        <Button variant="ghost" size="icon" className="-ms-3" aria-label="Open menu">
          <Menu strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[min(24rem,88vw)] gap-0 overflow-y-auto p-0"
        aria-describedby={undefined}
      >
        <SheetHeader className="h-16 justify-center px-5">
          <SheetTitle className="font-sans text-base font-medium">Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Menu" className="flex flex-1 flex-col px-5 pb-8">
          <Link
            href="/gift-sets"
            onClick={close}
            className="jar-shape relative mb-5 block aspect-16/9 overflow-hidden bg-forest"
          >
            <Image src="/images/gift-box.webp" alt="" fill sizes="22rem" className="object-cover object-[50%_72%]" />
            <span className="absolute start-4 bottom-4 rounded-full bg-cream px-3.5 py-1.5 text-[0.9375rem] font-medium">Gift sets</span>
          </Link>
          <ul className="grid">
            {mainNav.map(({ href, label }, i) => (
              <motion.li
                key={href}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.06 + i * 0.035, duration: 0.3, ease: settle }}
              >
                <Link href={href} onClick={close} className="block py-2 font-heading text-[1.875rem] leading-tight">
                  {label}
                </Link>
              </motion.li>
            ))}
          </ul>
          <ul className="mt-5 grid grid-cols-2 border-t pt-4">
            {more.slice(1).map(({ href, label }) => (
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
