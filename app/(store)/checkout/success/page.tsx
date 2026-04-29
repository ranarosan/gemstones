import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Order Confirmed" };

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { orderId?: string; session_id?: string };
}) {
  const order = searchParams.orderId
    ? await prisma.order.findUnique({
        where: { id: searchParams.orderId },
        include: { items: true },
      })
    : null;

  return (
    <div className="container flex flex-col items-center justify-center py-20 text-center">
      <CheckCircle2 className="h-16 w-16 text-gold" />
      <h1 className="mt-4 font-serif text-4xl font-bold">Order Confirmed</h1>
      <p className="mt-2 text-muted-foreground">
        Thank you! A confirmation has been sent to your email.
      </p>
      {order && (
        <div className="mt-6 w-full max-w-md rounded-lg border bg-white p-6 text-left">
          <p className="text-sm text-muted-foreground">Order Number</p>
          <p className="font-mono text-lg">#{order.id.slice(0, 8).toUpperCase()}</p>
          <p className="mt-4 text-sm text-muted-foreground">Total</p>
          <p className="text-lg font-semibold">{formatPrice(order.total)}</p>
        </div>
      )}
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/orders">View Orders</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}
