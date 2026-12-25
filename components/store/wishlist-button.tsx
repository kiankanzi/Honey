"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { cn } from "@/lib/utils";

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
  const saved = useWishlist().includes(productId);
  return (
    <Button
      type="button"
      variant="ghost"
      size={withLabel ? "default" : "icon"}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `Save ${name} to your wishlist`}
      className={cn(withLabel && "-me-2 px-3", className)}
      onClick={() => {
        const now = wishlist.toggle(productId);
        toast(now ? `Saved ${name}` : `Removed ${name} from your wishlist`, {
          action: { label: "Undo", onClick: () => wishlist.toggle(productId) },
        });
      }}
    >
      <motion.span
        key={saved ? "saved" : "not"}
        initial={saved ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0.45 }}
      >
        <Heart className={cn(saved && "fill-current")} strokeWidth={1.5} />
      </motion.span>
      {withLabel && (saved ? "Saved" : "Save")}
    </Button>
  );
}
