"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);
  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.open);

  return (
    <div className="container py-10">
      <h1 className="mb-8 font-serif text-4xl font-bold">Wishlist</h1>

      {items.length === 0 ? (
        <div className="rounded-lg border bg-white p-10 text-center">
          <p className="text-muted-foreground">Your wishlist is empty.</p>
          <Button asChild className="mt-4">
            <Link href="/products">Shop Now</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 rounded-lg border bg-white p-4">
              <Link href={`/products/${item.slug}`} className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link href={`/products/${item.slug}`} className="font-serif hover:text-gold">
                    {item.name}
                  </Link>
                  <p className="text-gold">{formatPrice(item.price)}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      addToCart({
                        productId: item.productId,
                        name: item.name,
                        slug: item.slug,
                        price: item.price,
                        image: item.image,
                        quantity: 1,
                        size: null,
                        stock: 10,
                      });
                      remove(item.productId);
                      toast({ title: "Moved to cart" });
                      openCart();
                    }}
                  >
                    Add to Cart
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => remove(item.productId)}
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
