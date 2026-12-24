"use client";

import { useSyncExternalStore } from "react";
import { MAX_PER_LINE } from "./site";

export type CartLine = {
  variantId: string;
  slug: string;
  name: string;
  label: string;
  priceCents: number;
  image: string;
  /** Stock when the line was last checked. */
  stock: number;
  qty: number;
};

const KEY = "hiven.cart.v1";
const empty: CartLine[] = [];
let lines = empty;
let loaded = false;
const listeners = new Set<() => void>();

const isLine = (l: unknown): l is CartLine => {
  const x = l as CartLine;
  return (
    !!x &&
    typeof x.variantId === "string" &&
    typeof x.name === "string" &&
    typeof x.priceCents === "number" &&
    Number.isInteger(x.qty) &&
    x.qty > 0
  );
};

function read(): CartLine[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    const valid: CartLine[] = Array.isArray(parsed)
      ? parsed.filter(isLine).map((l) => ({ ...l, qty: Math.min(l.qty, MAX_PER_LINE) }))
      : [];
    return valid.length ? valid : empty;
  } catch {
    return empty;
  }
}

function snapshot() {
  if (!loaded) {
    lines = read();
    loaded = true;
  }
  return lines;
}

function write(next: CartLine[]) {
  lines = next.length ? next : empty;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Private windows can refuse storage. The cart then lasts until the tab closes.
  }
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  lines = read();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, snapshot, () => empty);
export const useCartCount = () => useCart().reduce((n, l) => n + l.qty, 0);

export const cart = {
  /** Returns how many were actually added, which is fewer when stock runs out. */
  add(line: Omit<CartLine, "qty">, qty = 1) {
    const now = snapshot();
    const have = now.find((l) => l.variantId === line.variantId)?.qty ?? 0;
    const next = Math.min(have + qty, line.stock, MAX_PER_LINE);
    if (next > have)
      write(
        have
          ? now.map((l) => (l.variantId === line.variantId ? { ...line, qty: next } : l))
          : [...now, { ...line, qty: next }],
      );
    return next - have;
  },
  setQty(variantId: string, qty: number) {
    write(
      snapshot().map((l) =>
        l.variantId === variantId ? { ...l, qty: Math.max(1, Math.min(qty, l.stock || 1, MAX_PER_LINE)) } : l,
      ),
    );
  },
  remove(variantId: string) {
    write(snapshot().filter((l) => l.variantId !== variantId));
  },
  replace: (next: CartLine[]) => write(next),
  clear: () => write([]),
};

export const subtotalOf = (items: CartLine[]) =>
  items.reduce((sum, l) => sum + l.priceCents * l.qty, 0);

/* The basket panel can be opened from anywhere, so its state lives here too. */
let open = false;
const openListeners = new Set<() => void>();
export const cartPanel = {
  set(value: boolean) {
    open = value;
    openListeners.forEach((l) => l());
  },
  use: () =>
    useSyncExternalStore(
      (l) => {
        openListeners.add(l);
        return () => openListeners.delete(l);
      },
      () => open,
      () => false,
    ),
};
