"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { count } from "@/lib/format";
import { number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/lib/wishlist";
import { addToCart } from "./add-button";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Empty } from "./page-notes";
import { ProductCard } from "./product-card";
import { CardSkeletons } from "./skeletons";

const never = () => () => {};

export function SavedProducts({ products }: { products: CardProduct[] }) {
  const lang = useLang();
  const t = useTwo();
  const ids = useWishlist();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  if (!mounted)
    return (
      <div role="status" aria-label={t("پسندیده‌ها دارد باز می‌شود", "Loading saved products")}>
        <CardSkeletons count={3} />
      </div>
    );
  const saved = ids.flatMap((id) => products.filter((p) => p.id === id)).reverse();
  if (!saved.length)
    return (
      <Empty
        title={t("هنوز چیزی را نشان نکرده‌اید", "Nothing saved yet")}
        action={
          <>
            <Button asChild size="lg">
              <Link href="/shop">{t("دیدن فروشگاه", "Browse the shop")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/find">{t("کدام عسل به شما می‌خورد؟", "Find your honey")}</Link>
            </Button>
          </>
        }
      >
        {t("قلب کنار هر محصول را بزنید تا اینجا بماند.", "Press the heart on any product and it will wait for you here.")}
      </Empty>
    );
  const ready = saved.filter((p) => p.inStock);
  return (
    <>
      {saved.length > 1 && (
        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 md:mb-10">
          <p className="text-lg text-muted-foreground">{count(lang, saved.length, "محصول", "product")}</p>
          {ready.length > 1 && (
            <Button
              variant="outline"
              onClick={() => {
                for (const p of ready) addToCart(lang, p, p.variants.find((v) => v.stock > 0)!.id);
              }}
            >
              {ready.length === saved.length ? t("افزودن همه به سبد", "Add all to cart") : t(`افزودن ${number(lang, ready.length)} تای موجود به سبد`, `Add the ${ready.length} in stock to cart`)}
            </Button>
          )}
        </div>
      )}
      <ul className="grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:grid-cols-3 lg:gap-x-14">
        <AnimatePresence initial={false} mode="popLayout">
          {saved.map((p, i) => (
            <motion.li
              key={p.id}
              layout="position"
              transition={{ duration: 0.6, ease: settle }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.18 } }}
              className={cn("grid", i % 2 === 1 && "max-lg:mt-10 max-lg:-mb-10", i % 3 === 1 && "lg:mt-16 lg:-mb-16", i % 3 === 2 && "lg:mt-5 lg:-mb-5")}
            >
              <ProductCard product={p} at={i} headingLevel="h2" sizes="(min-width: 1024px) 24rem, 50vw" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
