"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Boxes,
  ChefHat,
  LayoutDashboard,
  Mail,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Tags,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const groups = [
  [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/customers", label: "Customers", icon: Users },
  ],
  [
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/categories", label: "Categories", icon: Tags },
    { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  ],
  [
    { href: "/admin/articles", label: "Articles", icon: BookOpen },
    { href: "/admin/recipes", label: "Recipes", icon: ChefHat },
    { href: "/admin/reviews", label: "Reviews", icon: Star },
    { href: "/admin/messages", label: "Messages", icon: Mail },
  ],
  [{ href: "/admin/settings", label: "Settings", icon: Settings }],
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="grid gap-4">
      {groups.map((group, i) => (
        <ul key={i} className="grid gap-0.5">
          {group.map(({ href, label, icon: Icon }) => {
            const on = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-md px-3 text-[0.9375rem] text-muted-foreground transition-colors hover:bg-charcoal/5 hover:text-foreground max-lg:h-11",
                    on && "bg-card font-medium text-foreground hover:bg-card",
                  )}
                >
                  <Icon className="size-[1.125rem]" strokeWidth={1.5} aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </nav>
  );
}

export function AdminMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Admin menu" className="-ms-2.5">
          <Menu strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" aria-describedby={undefined} className="w-72 gap-0 bg-ivory p-0">
        <SheetHeader className="h-16 justify-center px-6">
          <SheetTitle className="text-d4">Shop admin</SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto px-3 pb-6">
          <AdminNav onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
