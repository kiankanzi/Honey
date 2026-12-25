"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { plural } from "@/lib/format";
import { useWishlist } from "@/lib/wishlist";
import { addToCart } from "./add-button";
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
        <CardSkeletons count={4} />
      </div>
    );
  const saved = ids.flatMap((id) => products.filter((p) => p.id === id)).reverse();
  if (!saved.length)
    return (
      <Empty
        title="Nothing saved yet"
        action={
          <>
            <Button asChild>
              <Link href="/shop">Browse the shop</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/find">Find your honey</Link>
            </Button>
          </>
        }
      >
        Press the heart on any product and it will wait for you here.
      </Empty>
    );
  const ready = saved.filter((p) => p.inStock);
  return (
    <>
      {saved.length > 1 && (
        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="text-lg text-muted-foreground">{plural(saved.length, "product")}</p>
          {ready.length > 1 && (
            <Button
              variant="outline"
              onClick={() => {
                for (const p of ready) addToCart(p, p.variants.find((v) => v.stock > 0)!.id);
              }}
            >
              Add {ready.length === saved.length ? "all" : `the ${ready.length} in stock`} to cart
            </Button>
          )}
        </div>
      )}
      <ul className="grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-6 lg:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {saved.map((p) => (
            <motion.li
              key={p.id}
              layout="position"
              transition={{ type: "spring", duration: 0.5, bounce: 0.06 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
              className="grid"
            >
              <ProductCard product={p} headingLevel="h2" sizes="(min-width: 1024px) 21rem, 50vw" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
