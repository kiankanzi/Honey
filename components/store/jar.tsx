"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, ViewTransition } from "react";
import { JAR } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { Link } from "./lang";

/** A jar on a clear background with the shadow it stands in. */
export function Jar({ src, alt = "", sizes, className, eager, flies = true }: { src: string; alt?: string; sizes: string; className?: string; eager?: boolean; flies?: boolean }) {
  return (
    <span className={cn("relative block", className)}>
      <span
        aria-hidden
        className="absolute inset-x-[4%] -bottom-[4%] h-[12%] bg-[radial-gradient(closest-side,rgb(51_32_15/0.4),transparent)]"
      />
      <Image src={src} alt={alt} {...JAR} sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} data-flies={flies ? "" : undefined} draggable={false} className="relative h-auto w-full" />
    </span>
  );
}

/**
 * Carries a product's picture from a card to its own page. A name may only be on the screen once,
 * so a card takes it at the moment it's opened and gives it back when the page is left.
 */
export function Carried({ slug, active, children }: { slug: string; active: boolean; children: React.ReactNode }) {
  return (
    <ViewTransition name={active ? `product-${slug}` : undefined} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

export function useCarried() {
  const [active, setActive] = useState(false);
  useEffect(() => () => setActive(false), []);
  return [active, useCallback(() => setActive(true), [])] as const;
}

/**
 * A link to a product page. The page loads as soon as someone reaches for the link, because the picture
 * can only travel to a page that's already there when they press it.
 */
export function ProductLink({ slug, onCarry, ...props }: Omit<React.ComponentProps<typeof Link>, "href" | "prefetch"> & { slug: string; onCarry: () => void }) {
  const [near, setNear] = useState(false);
  const reach = () => setNear(true);
  return <Link {...props} href={`/shop/${slug}`} prefetch={near ? true : null} onPointerEnter={reach} onTouchStart={reach} onFocus={reach} onClick={onCarry} />;
}
