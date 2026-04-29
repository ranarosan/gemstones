import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { sendEmail, orderConfirmationEmail } from "@/lib/resend";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = headers().get("stripe-signature") ?? "";
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook verification failed: ${err.message}` }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      if (!orderId) break;
      const order = await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "PAID",
          status: "PROCESSING",
          paymentIntentId: session.payment_intent as string,
        },
        include: { items: true },
      });
      // Decrement stock
      await Promise.all(
        order.items.map((i) =>
          prisma.product.update({
            where: { id: i.productId },
            data: { stock: { decrement: i.quantity } },
          })
        )
      );
      // Send confirmation
      await sendEmail({
        to: order.email,
        subject: `Order confirmed: #${order.id.slice(0, 8)}`,
        html: orderConfirmationEmail({
          name: (order.shippingAddress as any).name ?? "Customer",
          orderId: order.id,
          total: order.total,
          items: order.items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        }),
      }).catch(() => null);
      break;
    }
    case "payment_intent.payment_failed": {
      const intent = event.data.object as Stripe.PaymentIntent;
      await prisma.order
        .updateMany({
          where: { paymentIntentId: intent.id },
          data: { paymentStatus: "FAILED" },
        })
        .catch(() => null);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
