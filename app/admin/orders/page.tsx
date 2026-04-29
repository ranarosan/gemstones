import { prisma } from "@/lib/prisma";
import { OrderTable } from "@/components/admin/OrderTable";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl font-bold">Orders ({orders.length})</h1>
      <OrderTable orders={orders} />
    </div>
  );
}
