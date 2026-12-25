"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { cn } from "@/lib/utils";
import { useTwo } from "./lang";
import { settle } from "./motion";

export function WishlistButton({
  productId,
  name,
  withLabel,
  className,
}: {
  productId: string;
  name: string;
  withLabel?: boolean;
  className?: string;
}) {
  const t = useTwo();
  const saved = useWishlist().includes(productId);
  return (
    <Button
      type="button"
      variant="ghost"
      size={withLabel ? "default" : "icon"}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : t(`نگه داشتن ${name} در پسندیده‌ها`, `Save ${name} to your wishlist`)}
      className={cn(withLabel && "-me-2 px-3", className)}
      onClick={() => {
        const now = wishlist.toggle(productId);
        toast(now ? t(`${name} در پسندیده‌هاست`, `Saved ${name}`) : t(`${name} از پسندیده‌ها برداشته شد`, `Removed ${name} from your wishlist`), {
          action: { label: t("برگردان", "Undo"), onClick: () => wishlist.toggle(productId) },
        });
      }}
    >
      <motion.span
        key={saved ? "saved" : "not"}
        initial={saved ? { opacity: 0, scale: 0.8 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: settle }}
      >
        <Heart className={cn(saved && "fill-primary")} strokeWidth={1.75} />
      </motion.span>
      {withLabel && (saved ? t("پسندیده شد", "Saved") : t("پسندیدن", "Save"))}
    </Button>
  );
}
