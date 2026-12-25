"use client";

import { useEffect } from "react";

/** Fetches code the page can do without once it has nothing better to do, so the first press doesn't wait for it. */
export function useApart(load: () => Promise<unknown>) {
  useEffect(() => {
    const go = () => void load().catch(() => {});
    if (!("requestIdleCallback" in window)) {
      const id = setTimeout(go, 1500);
      return () => clearTimeout(id);
    }
    const id = requestIdleCallback(go, { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }, [load]);
}
