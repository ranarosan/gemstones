import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { WishlistButton } from "./WishlistButton";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const discount =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
      : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative block overflow-hidden rounded-lg bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <Badge className="absolute left-3 top-3" variant="default">
            -{discount}%
          </Badge>
        )}
        {product.stock === 0 && (
          <Badge className="absolute left-3 top-3" variant="secondary">
            Sold Out
          </Badge>
        )}
        <WishlistButton
          className="absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100"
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
      <div className="p-4">
        {product.category && (
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{product.category.name}</p>
        )}
        <h3 className="mt-1 line-clamp-1 font-serif text-base font-medium">{product.name}</h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-semibold text-luxury-black">{formatPrice(product.price)}</span>
          {product.comparePrice && (
            <span className="text-sm text-muted-foreground line-through">{formatPrice(product.comparePrice)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
