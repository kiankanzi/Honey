"use client";

import { useSyncExternalStore } from "react";

/** A value outside React that any component can set and read. */
export function shared<T>(first: T) {
  let value = first;
  const watching = new Set<() => void>();
  return {
    set(next: T) {
      value = next;
      watching.forEach((l) => l());
    },
    use: () =>
      useSyncExternalStore(
        (l) => {
          watching.add(l);
          return () => watching.delete(l);
        },
        () => value,
        () => first,
      ),
  };
}
