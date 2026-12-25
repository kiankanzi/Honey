"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";
import { Direction } from "radix-ui";
import { barePath, dirOf, localPath, other, two, type Lang } from "@/lib/i18n";
import { say } from "@/lib/messages";

const Language = createContext<Lang>("fa");

export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => (
  <Language value={lang}>
    <Direction.Provider dir={dirOf(lang)}>{children}</Direction.Provider>
  </Language>
);
export const useLang = () => useContext(Language);
/** `const t = useTwo()`, then `t("سبد", "Cart")`. */
export const useTwo = () => two(useLang());

/**
 * The address without its language. The page behind "/shop" is really /fa/shop, and which of the two
 * usePathname() gives depends on where it runs, so nothing should compare addresses without this.
 */
export const usePath = () => barePath(usePathname());

/** next/link that keeps to the language of the page. Give it the Persian address: "/shop". */
export function Link({ href, ...props }: Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink {...props} href={localPath(useLang(), href)} />;
}

/** A server answer in the page's language. */
export function Say({ children }: { children: string | undefined }) {
  return <>{say(useLang(), children)}</>;
}

/**
 * The same page in the other language. A plain link, because the two languages have their own <html>
 * and changing it means loading the page anew.
 */
export function LangSwitch({ className }: { className?: string }) {
  const to = other(useLang());
  const href = localPath(to, usePath());
  return (
    <a
      href={href}
      hrefLang={to}
      lang={to}
      className={className}
      // Filters and searches live in the address, and they should survive the change.
      onClick={(e) => {
        if (window.location.search) e.currentTarget.href = href + window.location.search;
      }}
    >
      {to === "fa" ? "فارسی" : "English"}
    </a>
  );
}
