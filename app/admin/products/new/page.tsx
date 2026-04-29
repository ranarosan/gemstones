import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "New Product" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { order: "asc" } });
  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl font-bold">New Product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
