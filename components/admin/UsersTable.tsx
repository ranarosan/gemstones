"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import type { User, Role } from "@/types";

type Row = User & { _count: { orders: number } };

export function UsersTable({ users }: { users: Row[] }) {
  const router = useRouter();

  async function setRole(id: string, role: Role) {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      toast({ title: "Error", description: "Failed to update role", variant: "destructive" });
      return;
    }
    toast({ title: `Role updated to ${role}` });
    router.refresh();
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-white">
      <table className="min-w-full divide-y">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Orders</th>
            <th className="px-4 py-3">Joined</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y text-sm">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3">{u.name ?? "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
              <td className="px-4 py-3">
                <Badge variant={u.role === "ADMIN" ? "default" : "muted"}>{u.role}</Badge>
              </td>
              <td className="px-4 py-3">{u._count.orders}</td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
              <td className="px-4 py-3 text-right">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRole(u.id, u.role === "ADMIN" ? "USER" : "ADMIN")}
                >
                  {u.role === "ADMIN" ? "Demote to USER" : "Promote to ADMIN"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
