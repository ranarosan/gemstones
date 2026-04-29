import { HeroBanner } from "@/components/store/HeroBanner";
import { CategoryGrid } from "@/components/store/CategoryGrid";
import { FeatureSection } from "@/components/store/FeatureSection";
import { NewsletterSignup } from "@/components/store/NewsletterSignup";
import { ProductGrid } from "@/components/store/ProductGrid";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const revalidate = 60;

async function getHomeData() {
  const [featured, categories] = await Promise.all([
    prisma.product.findMany({
      where: { featured: true, published: true },
      include: { category: true },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
  ]);
  return { featured, categories };
}

export default async function HomePage() {
  const { featured, categories } = await getHomeData();

  return (
    <>
      <HeroBanner />
      <CategoryGrid categories={categories} />

      <section className="container py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-2 text-sm uppercase tracking-[0.3em] text-gold">Bestsellers</p>
            <h2 className="font-serif text-4xl font-bold">Featured Pieces</h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/products">View All</Link>
          </Button>
        </div>
        <ProductGrid products={featured} />
      </section>

      <FeatureSection />
      <NewsletterSignup />
    </>
  );
}
