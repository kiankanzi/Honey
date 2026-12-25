"use client";

import { useEffect, useState } from "react";

/**
 * Clear at the top of a page. Once there is something underneath it becomes a tray of milk that steps
 * aside while you read down and comes back as soon as you turn around.
 */
export function HeaderBar({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState({ scrolled: false, away: false });
  useEffect(() => {
    let last = window.scrollY;
    const check = () => {
      const y = window.scrollY;
      const moved = y - last;
      if (Math.abs(moved) < 6 && y > 12) return;
      last = y;
      setState((s) => {
        const next = { scrolled: y > 12, away: y > 320 && moved > 0 };
        return s.scrolled === next.scrolled && s.away === next.away ? s : next;
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <header
      data-site-header
      data-scrolled={state.scrolled ? "" : undefined}
      data-away={state.away ? "" : undefined}
      style={{ viewTransitionName: "site-header" }}
      className="group/header sticky top-0 z-40 transition-[transform,color] duration-500 ease-settle data-away:not-focus-within:-translate-y-[120%]"
    >
      <span
        aria-hidden
        className="absolute inset-x-2 inset-y-0 -z-1 origin-top -translate-y-[180%] rounded-b-[1.75rem] bg-milk shadow-[0_18px_40px_-28px_rgb(51_32_15/0.55)] transition-transform duration-500 ease-settle group-data-scrolled/header:translate-y-0 lg:inset-x-6 lg:rounded-b-[2.25rem]"
      />
      {children}
    </header>
  );
}
