import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/profile");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true, reviews: true } },
    },
  });

  return (
    <div className="container py-10">
      <h1 className="mb-8 font-serif text-4xl font-bold">Profile</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Account Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-muted-foreground">Name: </span>{user?.name}</p>
            <p><span className="text-muted-foreground">Email: </span>{user?.email}</p>
            <p><span className="text-muted-foreground">Role: </span>{user?.role}</p>
            <p><span className="text-muted-foreground">Member since: </span>{user?.createdAt.toLocaleDateString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Orders placed: <b>{user?._count.orders}</b></p>
            <p>Reviews written: <b>{user?._count.reviews}</b></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
