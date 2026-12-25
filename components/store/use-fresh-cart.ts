"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { refreshCart, type CartNote } from "@/lib/actions/cart";
import { cart, useCart } from "@/lib/cart";

/** Checks the saved cart against current prices and stock once, and again whenever asked. */
export function useFreshCart() {
  const lines = useCart();
  const [notes, setNotes] = useState<CartNote[]>([]);
  const [ready, setReady] = useState(false);
  const latest = useRef(lines);
  useEffect(() => {
    latest.current = lines;
  });

  const check = useCallback(async () => {
    const before = latest.current;
    if (before.length) {
      const fresh = await refreshCart(before).catch(() => null);
      // If the cart changed while we were asking, leave the newer version alone.
      if (fresh && latest.current === before) {
        setNotes(fresh.notes);
        cart.replace(fresh.lines);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const id = setTimeout(check);
    return () => clearTimeout(id);
  }, [check]);

  return { lines, notes, ready, check };
}
