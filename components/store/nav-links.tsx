"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/lib/site";

export function NavLinks() {
  const path = usePathname();
  return <NavList current={path} />;
}

/** Also the fallback while the current path isn't known yet. */
export function NavList({ current }: { current?: string }) {
  return (
    <ul className="flex items-center gap-7 xl:gap-9">
      {mainNav.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={current === href || current?.startsWith(`${href}/`) ? "page" : undefined}
            className="py-2 text-[0.9375rem] decoration-1 underline-offset-8 transition-colors hover:underline aria-[current=page]:underline"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
