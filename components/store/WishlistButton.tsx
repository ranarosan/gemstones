"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import type { WishlistItem } from "@/types";

export function WishlistButton({ item, className }: { item: WishlistItem; className?: string }) {
  const has = useWishlistStore((s) => s.has(item.productId));
  const toggle = useWishlistStore((s) => s.toggle);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle(item);
        toast({
          title: has ? "Removed from wishlist" : "Added to wishlist",
          description: item.name,
        });
      }}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-luxury-black shadow transition-colors hover:bg-gold hover:text-white",
        className
      )}
      aria-label="Toggle wishlist"
    >
      <Heart className={cn("h-4 w-4", has && "fill-gold text-gold")} />
    </button>
  );
}
