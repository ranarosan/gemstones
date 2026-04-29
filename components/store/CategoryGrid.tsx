import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="container py-20">
      <div className="text-center">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-gold">Explore</p>
        <h2 className="font-serif text-4xl font-bold">Shop by Category</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Discover our meticulously curated collections, each piece a testament to enduring craftsmanship.
        </p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${c.slug}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-lg"
          >
            {c.image && (
              <Image
                src={c.image}
                alt={c.name}
                fill
                sizes="(max-width: 768px) 50vw, 20vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-center text-white">
              <h3 className="font-serif text-xl font-semibold">{c.name}</h3>
              <p className="mt-1 text-xs uppercase tracking-wider text-gold">Shop Now →</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
