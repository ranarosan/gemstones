import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export function HeroBanner() {
  return (
    <section className="relative h-[80vh] min-h-[520px] w-full overflow-hidden">
      <Image
        src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920&q=80"
        alt="Luxury diamond jewelry"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
      <div className="container relative z-10 flex h-full flex-col justify-center text-white">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-gold">Est. 1892</p>
        <h1 className="font-serif text-5xl font-bold leading-tight text-balance md:text-7xl max-w-2xl">
          Timeless Beauty.<br />Extraordinary Diamonds.
        </h1>
        <p className="mt-6 max-w-lg text-lg text-white/80">
          Hand-selected, ethically sourced diamonds set in the world's finest jewelry.
          Experience luxury, crafted for generations.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/products">Shop Collection</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-luxury-black">
            <Link href="/categories/rings">Engagement Rings</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
