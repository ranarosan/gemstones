import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe, formatAmountForStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validations";
import { absoluteUrl } from "@/lib/utils";
import { sendEmail, orderConfirmationEmail } from "@/lib/resend";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { items, shippingAddress, notes } = checkoutSchema.parse(body);

    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const lineItems = items.map((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (!p) throw new Error(`Product not found: ${i.productId}`);
      if (p.stock < i.quantity) throw new Error(`Not enough stock for ${p.name}`);
      return {
        product: p,
        quantity: i.quantity,
        size: i.size ?? null,
      };
    });

    const subtotal = lineItems.reduce((s, li) => s + li.product.price * li.quantity, 0);
    const shipping = subtotal > 500 ? 0 : 25;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    // Create pending order
    const order = await prisma.order.create({
      data: {
        userId: session.user.id,
        subtotal,
        shipping,
        tax,
        total,
        status: "PENDING",
        paymentStatus: "PENDING",
        shippingAddress: shippingAddress as any,
        email: shippingAddress.email,
        phone: shippingAddress.phone,
        notes,
        items: {
          create: lineItems.map((li) => ({
            productId: li.product.id,
            name: li.product.name,
            image: li.product.images[0],
            price: li.product.price,
            quantity: li.quantity,
            size: li.size,
          })),
        },
      },
      include: { items: true },
    });

    // If Stripe not configured, fall back to directly marking paid (demo)
    if (!process.env.STRIPE_SECRET_KEY) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "PAID", status: "PROCESSING" },
      });
      // Decrement stock
      await Promise.all(
        lineItems.map((li) =>
          prisma.product.update({
            where: { id: li.product.id },
            data: { stock: { decrement: li.quantity } },
          })
        )
      );
      await sendEmail({
        to: shippingAddress.email,
        subject: `Order confirmed: #${order.id.slice(0, 8)}`,
        html: orderConfirmationEmail({
          name: shippingAddress.name,
          orderId: order.id,
          total,
          items: lineItems.map((li) => ({
            name: li.product.name,
            quantity: li.quantity,
            price: li.product.price,
          })),
        }),
      }).catch(() => null);
      return NextResponse.json({ orderId: order.id });
    }

    // Create Stripe checkout session
    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        ...lineItems.map((li) => ({
          quantity: li.quantity,
          price_data: {
            currency: "usd",
            product_data: {
              name: li.product.name,
              images: [li.product.images[0]],
              metadata: { productId: li.product.id },
            },
            unit_amount: formatAmountForStripe(li.product.price),
          },
        })),
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            product_data: { name: "Shipping + Tax" },
            unit_amount: formatAmountForStripe(shipping + tax),
          },
        },
      ],
      customer_email: shippingAddress.email,
      metadata: { orderId: order.id },
      success_url: absoluteUrl(`/checkout/success?orderId=${order.id}&session_id={CHECKOUT_SESSION_ID}`),
      cancel_url: absoluteUrl("/cart"),
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentIntentId: stripeSession.payment_intent as string | undefined },
    });

    return NextResponse.json({ url: stripeSession.url, orderId: order.id });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message ?? "Checkout failed" }, { status: 400 });
  }
}
