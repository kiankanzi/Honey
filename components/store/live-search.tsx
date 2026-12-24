"use client";

import { useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";

/** Filters a list while typing. The address bar holds the search, this box only edits it. */
export function LiveSearch({
  q,
  label,
  onSearch,
  className,
}: {
  q: string;
  label: string;
  onSearch: (q: string) => void;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  // A cleared filter, a link or the back button changes the search without anyone typing.
  useEffect(() => {
    const box = ref.current;
    if (box && document.activeElement !== box) box.value = q;
  }, [q]);
  return (
    <Input
      ref={ref}
      type="search"
      defaultValue={q}
      onChange={(e) => onSearch(e.target.value.trim())}
      aria-label={label}
      placeholder={label}
      className={className}
    />
  );
}
