import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/store/ProductGrid";
import { CategoryFilter } from "@/components/store/CategoryFilter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Prisma } from "@prisma/client";

type SearchParams = {
  category?: string;
  maxPrice?: string;
  minPrice?: string;
  material?: string;
  gemstone?: string;
  sort?: string;
  page?: string;
  search?: string;
};

const PAGE_SIZE = 12;

function buildOrder(sort?: string): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price-asc":
      return { price: "asc" };
    case "price-desc":
      return { price: "desc" };
    case "featured":
      return { featured: "desc" };
    default:
      return { createdAt: "desc" };
  }
}

export const metadata = {
  title: "All Jewelry",
  description: "Browse our complete collection of fine diamond jewelry.",
};

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const where: Prisma.ProductWhereInput = { published: true };

  if (searchParams.category) {
    where.category = { slug: searchParams.category };
  }
  if (searchParams.search) {
    where.OR = [
      { name: { contains: searchParams.search, mode: "insensitive" } },
      { description: { contains: searchParams.search, mode: "insensitive" } },
    ];
  }
  if (searchParams.maxPrice || searchParams.minPrice) {
    where.price = {};
    if (searchParams.minPrice) where.price.gte = Number(searchParams.minPrice);
    if (searchParams.maxPrice) where.price.lte = Number(searchParams.maxPrice);
  }
  if (searchParams.material) {
    const mats = searchParams.material.split(",");
    where.OR = (where.OR ?? []).concat(
      mats.map((m) => ({ material: { contains: m, mode: "insensitive" } }))
    );
  }
  if (searchParams.gemstone) {
    const gems = searchParams.gemstone.split(",");
    where.AND = gems.map((g) => ({ gemstone: { contains: g, mode: "insensitive" } }));
  }

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: buildOrder(searchParams.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="bg-luxury-cream">
      <div className="container py-10">
        <div className="mb-8">
          <h1 className="font-serif text-4xl font-bold">All Jewelry</h1>
          <p className="mt-1 text-muted-foreground">
            {total} products · Page {page} of {totalPages}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <CategoryFilter categories={categories} selectedCategory={searchParams.category} />

          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
              </p>
              <SortSelect current={searchParams.sort} />
            </div>

            <ProductGrid products={products} />

            {totalPages > 1 && <Pagination current={page} total={totalPages} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function SortSelect({ current }: { current?: string }) {
  return (
    <form>
      <Select name="sort" defaultValue={current ?? "newest"}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Newest</SelectItem>
          <SelectItem value="featured">Featured</SelectItem>
          <SelectItem value="price-asc">Price: Low → High</SelectItem>
          <SelectItem value="price-desc">Price: High → Low</SelectItem>
        </SelectContent>
      </Select>
    </form>
  );
}

function Pagination({ current, total }: { current: number; total: number }) {
  return (
    <div className="mt-10 flex justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const page = i + 1;
        return (
          <Link
            key={page}
            href={`?page=${page}`}
            className={`flex h-10 w-10 items-center justify-center rounded-md border text-sm ${
              page === current ? "bg-gold text-white" : "hover:bg-muted"
            }`}
          >
            {page}
          </Link>
        );
      })}
    </div>
  );
}
