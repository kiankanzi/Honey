"use client";

import { useEffect, useState } from "react";

/** Clear at the top of a page, solid once there is something scrolled underneath it. */
export function HeaderBar({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 12);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <header
      data-site-header
      data-scrolled={scrolled ? "" : undefined}
      style={{ viewTransitionName: "site-header" }}
      className="group/header sticky top-0 z-40 transition-[background-color,box-shadow,color] duration-300 ease-settle"
    >
      {children}
    </header>
  );
}
