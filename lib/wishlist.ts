"use client";

import { useSyncExternalStore } from "react";
import { saveWish, syncWishlist } from "@/lib/actions/wishlist";
import { SIGNED_IN_COOKIE } from "@/lib/signed-in-cookie";

/** Saved in this browser, and in the account as well once someone is signed in. */
const KEY = "hiven.wishlist.v1";
const empty: string[] = [];
let ids = empty;
let loaded = false;
let synced = false;
const listeners = new Set<() => void>();

export const isSignedIn = () =>
  document.cookie.split("; ").some((c) => c.startsWith(`${SIGNED_IN_COOKIE}=`));

function read(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) && parsed.length ? parsed.filter((v) => typeof v === "string") : empty;
  } catch {
    return empty;
  }
}

function snapshot() {
  if (!loaded) {
    ids = read();
    loaded = true;
  }
  return ids;
}

function write(next: string[]) {
  ids = next.length ? next : empty;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // See lib/cart.ts
  }
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  ids = read();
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

export const useWishlist = () => useSyncExternalStore(subscribe, snapshot, () => empty);

export const wishlist = {
  /** Merges what this browser saved with what the account holds. Runs once per visit. */
  async sync() {
    if (synced || !isSignedIn()) return;
    synced = true;
    const merged = await syncWishlist(snapshot()).catch(() => null);
    if (merged) write(merged);
  },
  toggle(id: string) {
    const has = snapshot().includes(id);
    write(has ? ids.filter((x) => x !== id) : [...ids, id]);
    if (isSignedIn()) void saveWish(id, !has).catch(() => {});
    return !has;
  },
  /** After signing out, a shared computer shouldn't keep showing someone's list. */
  forget() {
    synced = false;
    write([]);
  },
};
