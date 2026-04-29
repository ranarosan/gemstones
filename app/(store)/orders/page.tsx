import { redirect } from "next/navigation";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export const metadata = { title: "My Orders" };

const STATUS_VARIANT: Record<OrderStatus, "default" | "secondary" | "success" | "warning" | "destructive"> = {
  PENDING: "warning",
  PROCESSING: "default",
  SHIPPED: "secondary",
  DELIVERED: "success",
  CANCELLED: "destructive",
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container py-10">
      <h1 className="mb-8 font-serif text-4xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-lg border bg-white p-10 text-center">
          <p className="text-muted-foreground">You haven&apos;t placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-lg border bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Order</p>
                  <p className="font-mono text-sm">#{o.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Placed</p>
                  <p>{formatDate(o.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="font-medium">{formatPrice(o.total)}</p>
                </div>
                <div>
                  <Badge variant={STATUS_VARIANT[o.status]}>{o.status}</Badge>
                </div>
              </div>
              <div className="mt-4 flex gap-3 overflow-x-auto">
                {o.items.map((i) => (
                  <div key={i.id} className="flex flex-shrink-0 items-center gap-2 rounded border p-2">
                    <div className="relative h-12 w-12 overflow-hidden rounded">
                      <Image src={i.image} alt={i.name} fill className="object-cover" />
                    </div>
                    <div className="text-sm">
                      <p className="line-clamp-1">{i.name}</p>
                      <p className="text-xs text-muted-foreground">Qty {i.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
