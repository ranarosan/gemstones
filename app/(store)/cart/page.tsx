"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { CartItem } from "@/components/store/CartItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";
import { useState } from "react";

export default function CartPage() {
  const { items, subtotal } = useCartStore();
  const [promo, setPromo] = useState("");

  const shipping = subtotal() > 500 ? 0 : 25;
  const tax = subtotal() * 0.08;
  const total = subtotal() + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <h1 className="font-serif text-4xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add some sparkle to your life.</p>
        <Button asChild className="mt-6">
          <Link href="/products">Shop Now</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <h1 className="mb-8 font-serif text-4xl font-bold">Shopping Cart</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="rounded-lg border bg-white p-6">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <aside className="h-fit space-y-4 rounded-lg border bg-white p-6">
          <h2 className="font-serif text-xl">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal())}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (est.)</span>
              <span>{formatPrice(tax)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Input placeholder="Promo code" value={promo} onChange={(e) => setPromo(e.target.value)} />
            <Button variant="outline">Apply</Button>
          </div>

          <Separator />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Button asChild size="lg" className="w-full">
            <Link href="/checkout">Proceed to Checkout</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
