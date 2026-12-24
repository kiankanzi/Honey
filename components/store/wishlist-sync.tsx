"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { wishlist } from "@/lib/wishlist";

/** Looks again after each page change, because signing in is one. */
export function WishlistSync() {
  const path = usePathname();
  useEffect(() => {
    void wishlist.sync();
  }, [path]);
  return null;
}
