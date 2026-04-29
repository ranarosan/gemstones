"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Plus, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { WishlistButton } from "./WishlistButton";
import { formatPrice } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import type { Product } from "@/types";

export function ProductDetail({ product }: { product: Product }) {
  const [mainImage, setMainImage] = useState(product.images[0]);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | null>(product.sizes[0] ?? null);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.open);

  function addToCart() {
    if (product.sizes.length > 0 && !size) {
      toast({ title: "Please select a size", variant: "destructive" });
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images[0],
      quantity: qty,
      size,
      stock: product.stock,
    });
    toast({ title: "Added to cart", description: product.name });
    openCart();
  }

  const discount =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
      : 0;

  return (
    <div className="container grid gap-10 py-10 md:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
          <Image src={mainImage} alt={product.name} fill priority className="object-cover" />
          {discount > 0 && <Badge className="absolute left-4 top-4">-{discount}%</Badge>}
        </div>
        {product.images.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto scrollbar-hide">
            {product.images.map((img) => (
              <button
                key={img}
                onClick={() => setMainImage(img)}
                className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border-2 ${
                  mainImage === img ? "border-gold" : "border-transparent"
                }`}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          SKU: {product.sku}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold">{product.name}</h1>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-3xl font-semibold text-luxury-black">{formatPrice(product.price)}</span>
          {product.comparePrice && (
            <span className="text-lg text-muted-foreground line-through">{formatPrice(product.comparePrice)}</span>
          )}
        </div>

        <Badge variant={product.stock > 0 ? "success" : "destructive"} className="mt-3">
          {product.stock > 0 ? `In Stock (${product.stock} available)` : "Sold Out"}
        </Badge>

        <p className="mt-6 leading-relaxed text-muted-foreground">{product.description}</p>

        {product.sizes.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`h-10 w-10 rounded-md border text-sm ${
                    size === s
                      ? "border-gold bg-gold text-white"
                      : "border-input hover:border-gold"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center gap-1 rounded-md border">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:text-gold">
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[2rem] text-center">{qty}</span>
            <button
              onClick={() => setQty(Math.min(product.stock, qty + 1))}
              className="p-3 hover:text-gold"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <Button onClick={addToCart} size="lg" className="flex-1" disabled={product.stock === 0}>
            Add to Cart
          </Button>
          <WishlistButton
            item={{
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              comparePrice: product.comparePrice,
              image: product.images[0],
            }}
          />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="flex flex-col items-center gap-1">
            <Truck className="h-5 w-5 text-gold" />
            <span>Free Shipping</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <ShieldCheck className="h-5 w-5 text-gold" />
            <span>Lifetime Warranty</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <RotateCcw className="h-5 w-5 text-gold" />
            <span>30-Day Returns</span>
          </div>
        </div>

        <Separator className="my-6" />

        <Accordion type="single" collapsible defaultValue="specs">
          <AccordionItem value="desc">
            <AccordionTrigger>Description</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{product.description}</AccordionContent>
          </AccordionItem>
          <AccordionItem value="specs">
            <AccordionTrigger>Specifications</AccordionTrigger>
            <AccordionContent>
              <dl className="grid grid-cols-2 gap-y-2 text-sm">
                {product.material && (
                  <>
                    <dt className="text-muted-foreground">Material</dt>
                    <dd>{product.material}</dd>
                  </>
                )}
                {product.gemstone && (
                  <>
                    <dt className="text-muted-foreground">Gemstone</dt>
                    <dd>{product.gemstone}</dd>
                  </>
                )}
                {product.carat && (
                  <>
                    <dt className="text-muted-foreground">Carat</dt>
                    <dd>{product.carat}</dd>
                  </>
                )}
                {product.weight && (
                  <>
                    <dt className="text-muted-foreground">Weight</dt>
                    <dd>{product.weight}</dd>
                  </>
                )}
              </dl>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="shipping">
            <AccordionTrigger>Shipping & Returns</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              Complimentary insured shipping worldwide. 30-day returns. Each item arrives in
              signature GemStones packaging with a certificate of authenticity.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
