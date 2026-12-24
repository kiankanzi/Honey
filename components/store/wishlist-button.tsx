"use client";

import { Heart } from "lucide-react";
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
      variant={withLabel ? "outline" : "ghost"}
      size={withLabel ? "lg" : "icon"}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `Save ${name} to your wishlist`}
      className={className}
      onClick={() =>
        toast(wishlist.toggle(productId) ? `Saved ${name}` : `Removed ${name} from your wishlist`)
      }
    >
      <Heart className={cn(saved && "fill-current")} strokeWidth={1.5} />
      {withLabel && (saved ? "Saved" : "Save")}
    </Button>
  );
}

