"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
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

/** The same page in the other language, kept at the same place. */
export function LangSwitch({ className, onClick }: { className?: string; onClick?: () => void }) {
  const to = other(useLang());
  const href = localPath(to, usePath());
  const router = useRouter();
  return (
    <NextLink
      href={href}
      scroll={false}
      hrefLang={to}
      lang={to}
      className={className}
      onClick={onClick}
      // Filters and searches live in the address, and they should survive the change.
      onNavigate={(e) => {
        if (!window.location.search) return;
        e.preventDefault();
        router.push(href + window.location.search, { scroll: false });
      }}
    >
      {to === "fa" ? "فارسی" : "English"}
    </NextLink>
  );
}
