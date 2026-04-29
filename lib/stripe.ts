import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});

export function formatAmountForStripe(amount: number, currency = "usd") {
  return Math.round(amount * 100);
}
