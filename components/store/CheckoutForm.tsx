"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import { shippingAddressSchema } from "@/lib/validations";
import { toast } from "@/components/ui/use-toast";
import Image from "next/image";

type Form = {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  country: string;
  postalCode: string;
};

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCartStore();
  const [step, setStep] = useState<"shipping" | "review">("shipping");
  const [loading, setLoading] = useState(false);

  const form = useForm<Form>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: { country: "United States" },
  });

  const tax = subtotal() * 0.08;
  const shipping = subtotal() > 500 ? 0 : 25;
  const total = subtotal() + tax + shipping;

  const onSubmitShipping = form.handleSubmit(() => setStep("review"));

  async function placeOrder() {
    const values = form.getValues();
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size })),
          shippingAddress: values,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      if (data.url) {
        // Stripe redirect
        clearCart();
        window.location.href = data.url;
      } else if (data.orderId) {
        // Fallback order (no Stripe configured)
        clearCart();
        router.push(`/checkout/success?orderId=${data.orderId}`);
      }
    } catch (e) {
      toast({ title: "Checkout error", description: String(e), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="font-serif text-2xl">Your cart is empty</p>
        <Button className="mt-4" onClick={() => router.push("/products")}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="container grid gap-10 py-10 lg:grid-cols-[1fr_400px]">
      <div>
        <div className="mb-6 flex gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs ${
              step === "shipping" ? "bg-gold text-white" : "bg-muted"
            }`}
          >
            1. Shipping
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs ${
              step === "review" ? "bg-gold text-white" : "bg-muted"
            }`}
          >
            2. Review & Pay
          </span>
        </div>

        {step === "shipping" ? (
          <form onSubmit={onSubmitShipping} className="space-y-4 rounded-lg border bg-white p-6">
            <h2 className="font-serif text-2xl">Shipping Information</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Full Name" error={form.formState.errors.name?.message}>
                <Input {...form.register("name")} />
              </Field>
              <Field label="Email" error={form.formState.errors.email?.message}>
                <Input type="email" {...form.register("email")} />
              </Field>
              <Field label="Phone" error={form.formState.errors.phone?.message}>
                <Input {...form.register("phone")} />
              </Field>
              <Field label="Country" error={form.formState.errors.country?.message}>
                <Input {...form.register("country")} />
              </Field>
              <div className="md:col-span-2">
                <Field label="Address Line 1" error={form.formState.errors.line1?.message}>
                  <Input {...form.register("line1")} />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Address Line 2 (optional)">
                  <Input {...form.register("line2")} />
                </Field>
              </div>
              <Field label="City" error={form.formState.errors.city?.message}>
                <Input {...form.register("city")} />
              </Field>
              <Field label="State / Region">
                <Input {...form.register("state")} />
              </Field>
              <Field label="Postal Code" error={form.formState.errors.postalCode?.message}>
                <Input {...form.register("postalCode")} />
              </Field>
            </div>
            <Button type="submit" size="lg" className="w-full md:w-auto">
              Continue to Payment
            </Button>
          </form>
        ) : (
          <div className="space-y-6 rounded-lg border bg-white p-6">
            <h2 className="font-serif text-2xl">Review Your Order</h2>
            <div>
              <h3 className="mb-2 font-medium">Shipping To</h3>
              <p className="text-sm text-muted-foreground">
                {form.getValues("name")}<br />
                {form.getValues("line1")}{form.getValues("line2") ? `, ${form.getValues("line2")}` : ""}<br />
                {form.getValues("city")}, {form.getValues("state")} {form.getValues("postalCode")}<br />
                {form.getValues("country")}
              </p>
              <button onClick={() => setStep("shipping")} className="mt-2 text-sm text-gold hover:underline">
                Edit
              </button>
            </div>
            <Separator />
            <div>
              <h3 className="mb-3 font-medium">Items</h3>
              <ul className="space-y-3">
                {items.map((i) => (
                  <li key={i.id} className="flex gap-3">
                    <div className="relative h-14 w-14 overflow-hidden rounded">
                      <Image src={i.image} alt={i.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 text-sm">
                      <p>{i.name} × {i.quantity}</p>
                      {i.size && <p className="text-muted-foreground">Size: {i.size}</p>}
                    </div>
                    <p className="text-sm font-medium">{formatPrice(i.price * i.quantity)}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Button size="lg" className="w-full" onClick={placeOrder} disabled={loading}>
              {loading ? "Processing…" : `Place Order · ${formatPrice(total)}`}
            </Button>
            <p className="text-xs text-muted-foreground">
              You will be redirected to Stripe for secure payment.
            </p>
          </div>
        )}
      </div>

      <aside className="h-fit rounded-lg border bg-white p-6">
        <h3 className="font-serif text-xl">Order Summary</h3>
        <div className="mt-4 space-y-2 text-sm">
          <Row label={`Subtotal (${items.length} items)`} value={formatPrice(subtotal())} />
          <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} />
          <Row label="Tax (est.)" value={formatPrice(tax)} />
        </div>
        <Separator className="my-3" />
        <Row label="Total" value={formatPrice(total)} bold />
      </aside>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1 block">{label}</Label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-semibold" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
