import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/checkout");

  return (
    <>
      <div className="border-b bg-luxury-cream">
        <div className="container py-6">
          <h1 className="font-serif text-3xl font-bold">Checkout</h1>
        </div>
      </div>
      <CheckoutForm />
    </>
  );
}
