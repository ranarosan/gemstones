import { prisma } from "@/lib/prisma";
import { UsersTable } from "@/components/admin/UsersTable";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
      resetToken: true,
      resetTokenExpiry: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl font-bold">Users ({users.length})</h1>
      <UsersTable users={users} />
    </div>
  );
}
