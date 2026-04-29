import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateOrderStatusSchema } from "@/lib/validations";
import { sendEmail, orderStatusEmail } from "@/lib/resend";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { status } = updateOrderStatusSchema.parse(body);

    const order = await prisma.order.update({
      where: { id: params.id },
      data: { status },
      include: { user: { select: { name: true, email: true } } },
    });

    if (order.user?.email) {
      await sendEmail({
        to: order.user.email,
        subject: `Your GemStones order #${order.id.slice(0, 8)} is now ${status}`,
        html: orderStatusEmail({
          name: order.user.name ?? "Customer",
          orderId: order.id,
          status,
        }),
      }).catch(() => null);
    }

    return NextResponse.json({ order });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Bad request" }, { status: 400 });
  }
}
