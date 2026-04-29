import Link from "next/link";
import { DollarSign, Package, ShoppingCart, Users, AlertTriangle, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatsCard } from "@/components/admin/StatsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/utils";

export default async function AdminDashboard() {
  const [revenueAgg, ordersCount, productsCount, usersCount, recentOrders, lowStock] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
    prisma.order.count(),
    prisma.product.count({ where: { published: true } }),
    prisma.user.count(),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.product.findMany({
      where: { stock: { lt: 5 }, published: true },
      take: 5,
      orderBy: { stock: "asc" },
    }),
  ]);

  const revenue = revenueAgg._sum.total ?? 0;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your store.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus className="mr-2 h-4 w-4" /> Add Product
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/orders">View Orders</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total Revenue"
          value={formatPrice(revenue)}
          change="+12% vs last month"
          icon={DollarSign}
          accent="gold"
        />
        <StatsCard
          label="Total Orders"
          value={ordersCount}
          change="+8% vs last month"
          icon={ShoppingCart}
          accent="blue"
        />
        <StatsCard
          label="Products"
          value={productsCount}
          icon={Package}
          accent="green"
        />
        <StatsCard
          label="Customers"
          value={usersCount}
          change="+15% vs last month"
          icon={Users}
          accent="red"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px]">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders`}
                  className="flex items-center justify-between border-b pb-3 last:border-0"
                >
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      #{o.id.slice(0, 8)}
                    </p>
                    <p className="text-sm font-medium">{o.user?.name ?? "Guest"}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatPrice(o.total)}</p>
                    <Badge variant="muted" className="mt-1">{o.status}</Badge>
                  </div>
                </Link>
              ))}
              {recentOrders.length === 0 && (
                <p className="text-center text-sm text-muted-foreground">No orders yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> Low Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between">
                  <Link href={`/admin/products/${p.id}/edit`} className="text-sm hover:text-gold">
                    {p.name}
                  </Link>
                  <Badge variant={p.stock === 0 ? "destructive" : "warning"}>
                    {p.stock} left
                  </Badge>
                </li>
              ))}
              {lowStock.length === 0 && (
                <li className="text-sm text-muted-foreground">All products are well stocked.</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
