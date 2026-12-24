"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { useWishlist } from "@/lib/wishlist";
import { Empty } from "./page-header";
import { ProductCard } from "./product-card";
import { CardSkeletons } from "./skeletons";

const never = () => () => {};

export function SavedProducts({ products }: { products: CardProduct[] }) {
  const ids = useWishlist();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  if (!mounted)
    return (
      <div role="status" aria-label="Loading saved products">
        <CardSkeletons count={4} className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4" />
      </div>
    );
  const saved = ids.flatMap((id) => products.filter((p) => p.id === id)).reverse();
  if (!saved.length)
    return (
      <Empty
        title="Nothing saved yet"
        action={
          <Button asChild>
            <Link href="/shop">Browse the shop</Link>
          </Button>
        }
      >
        Press the heart on any product and it will wait for you here.
      </Empty>
    );
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
      {saved.map((p) => (
        <li key={p.id} className="grid">
          <ProductCard product={p} headingLevel="h2" />
        </li>
      ))}
    </ul>
  );
}
