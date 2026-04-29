import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const addSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  size: z.string().optional().nullable(),
});

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { product: true },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { productId, quantity, size } = addSchema.parse(body);

  const existing = await prisma.cartItem.findFirst({
    where: { userId: session.user.id, productId, size: size ?? null },
  });
  if (existing) {
    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + quantity },
    });
    return NextResponse.json({ item: updated });
  }
  const item = await prisma.cartItem.create({
    data: { userId: session.user.id, productId, quantity, size: size ?? null },
  });
  return NextResponse.json({ item });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) await prisma.cartItem.delete({ where: { id } });
  else await prisma.cartItem.deleteMany({ where: { userId: session.user.id } });
  return NextResponse.json({ ok: true });
}
