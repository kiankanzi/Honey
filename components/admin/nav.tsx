"use client";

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
import { LangSwitch, Link, useLang, usePath, useTwo } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { signOut } from "@/lib/actions/account";
import { cn } from "@/lib/utils";
import { wishlist } from "@/lib/wishlist";
import { Latin } from "./bits";

const groups = [
  [
    { href: "/admin", label: { fa: "نمای کلی", en: "Overview" }, icon: LayoutDashboard },
    { href: "/admin/orders", label: { fa: "سفارش‌ها", en: "Orders" }, icon: ShoppingBag },
    { href: "/admin/customers", label: { fa: "مشتری‌ها", en: "Customers" }, icon: Users },
  ],
  [
    { href: "/admin/products", label: { fa: "محصولات", en: "Products" }, icon: Package },
    { href: "/admin/categories", label: { fa: "دسته‌ها", en: "Categories" }, icon: Tags },
    { href: "/admin/inventory", label: { fa: "موجودی", en: "Inventory" }, icon: Boxes },
  ],
  [
    { href: "/admin/articles", label: { fa: "یادداشت‌ها", en: "Articles" }, icon: BookOpen },
    { href: "/admin/recipes", label: { fa: "دستورهای آشپزی", en: "Recipes" }, icon: ChefHat },
    { href: "/admin/reviews", label: { fa: "نظرها", en: "Reviews" }, icon: Star },
    { href: "/admin/messages", label: { fa: "پیام‌ها", en: "Messages" }, icon: Mail },
  ],
  [{ href: "/admin/settings", label: { fa: "تنظیمات", en: "Settings" }, icon: Settings }],
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const lang = useLang();
  const path = usePath();
  return (
    <nav aria-label={lang === "fa" ? "مدیریت" : "Admin"} className="grid gap-4">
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
                    "flex h-10 items-center gap-3 rounded-full px-4 text-[0.9375rem] text-muted-foreground transition-colors hover:bg-bark/6 hover:text-foreground max-lg:h-11",
                    on && "bg-card font-medium text-foreground hover:bg-card",
                  )}
                >
                  <Icon className="size-[1.125rem]" strokeWidth={1.5} aria-hidden />
                  {label[lang]}
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </nav>
  );
}

/** Who is signed in, the way back to the shop, the other language and signing out. */
export function AdminFoot({ email }: { email: string }) {
  const lang = useLang();
  const t = useTwo();
  return (
    <div className="grid justify-items-start gap-3 px-4 pt-8 text-sm">
      <Link href="/" className="textlink">
        {t("دیدن فروشگاه", "View shop")}
      </Link>
      <LangSwitch className="textlink" />
      <p className="max-w-full text-muted-foreground">
        <Latin className="break-all">{email}</Latin>
      </p>
      <form action={signOut} onSubmit={() => wishlist.forget()}>
        <input type="hidden" name="lang" value={lang} />
        <Button type="submit" variant="outline" size="sm">
          {t("خروج از حساب", "Sign out")}
        </Button>
      </form>
    </div>
  );
}

export function AdminMenu({ email }: { email: string }) {
  const lang = useLang();
  const t = useTwo();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("منوی مدیریت", "Admin menu")} className="-ms-2.5">
          <Menu strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side={lang === "fa" ? "right" : "left"} aria-describedby={undefined} className="w-76 gap-0 bg-muted p-0">
        <SheetHeader className="h-18 justify-center px-7">
          <SheetTitle className="text-d4">{t("مدیریت فروشگاه", "Shop admin")}</SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto px-3 pb-6">
          <AdminNav onNavigate={() => setOpen(false)} />
          <AdminFoot email={email} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
