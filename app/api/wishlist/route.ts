import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ productId: z.string() });

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    include: { product: true },
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { productId } = schema.parse(body);
  const existing = await prisma.wishlist.findFirst({
    where: { userId: session.user.id, productId },
  });
  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, added: false });
  }
  await prisma.wishlist.create({
    data: { userId: session.user.id, productId },
  });
  return NextResponse.json({ ok: true, added: true });
}
