"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import type { CartItem as TCartItem } from "@/types";

export function CartItem({ item }: { item: TCartItem }) {
  const { removeItem, updateQuantity } = useCartStore();
  return (
    <div className="flex gap-4 border-b py-4">
      <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-md bg-muted">
        <Image src={item.image} alt={item.name} fill className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <Link href={`/products/${item.slug}`} className="font-serif hover:text-gold">
            {item.name}
          </Link>
          {item.size && <p className="text-sm text-muted-foreground">Size: {item.size}</p>}
          <p className="mt-1 text-gold">{formatPrice(item.price)}</p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-md border">
            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:text-gold">
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[1.5rem] text-center">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, Math.min(item.stock, item.quantity + 1))}
              className="p-2 hover:text-gold"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
