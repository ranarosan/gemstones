import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/store/ProductGrid";

export async function generateMetadata({ params }: { params: { category: string } }) {
  const cat = await prisma.category.findUnique({ where: { slug: params.category } });
  if (!cat) return {};
  return {
    title: cat.name,
    description: cat.description ?? `Browse our ${cat.name} collection.`,
  };
}

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const cat = await prisma.category.findUnique({
    where: { slug: params.category },
    include: {
      products: {
        where: { published: true },
        include: { category: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!cat) notFound();

  return (
    <>
      {cat.image && (
        <section className="relative h-80 w-full overflow-hidden">
          <Image src={cat.image} alt={cat.name} fill priority className="object-cover" />
          <div className="absolute inset-0 bg-black/50" />
          <div className="container relative z-10 flex h-full flex-col justify-center text-white">
            <h1 className="font-serif text-5xl font-bold">{cat.name}</h1>
            {cat.description && <p className="mt-3 max-w-xl">{cat.description}</p>}
          </div>
        </section>
      )}
      <div className="container py-10">
        <p className="mb-6 text-muted-foreground">{cat.products.length} products</p>
        <ProductGrid products={cat.products} />
      </div>
    </>
  );
}
