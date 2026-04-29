import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@gemstones.com";

type SendArgs = {
  to: string | string[];
  subject: string;
  html: string;
};

export async function sendEmail({ to, subject, html }: SendArgs) {
  if (!resend) {
    console.warn("[resend] RESEND_API_KEY not set — skipping email send", { to, subject });
    return { id: "skipped" };
  }
  const { data, error } = await resend.emails.send({ from: FROM, to, subject, html });
  if (error) throw error;
  return data;
}

export function orderConfirmationEmail(args: {
  name: string;
  orderId: string;
  total: number;
  items: { name: string; quantity: number; price: number }[];
}) {
  const rows = args.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0">${i.name} × ${i.quantity}</td><td style="text-align:right">$${(
          i.price * i.quantity
        ).toFixed(2)}</td></tr>`
    )
    .join("");
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#FAFAF8">
      <h1 style="font-family:'Playfair Display',serif;color:#1a1a1a">GemStones ♦</h1>
      <h2 style="color:#1a1a1a">Thank you for your order, ${args.name}!</h2>
      <p>Your order <b>#${args.orderId.slice(0, 8)}</b> has been confirmed.</p>
      <table style="width:100%;border-top:1px solid #e5e5e5;border-bottom:1px solid #e5e5e5;margin:16px 0">
        ${rows}
      </table>
      <p style="font-size:18px"><b>Total: $${args.total.toFixed(2)}</b></p>
      <p style="color:#6B6B6B;font-size:13px;margin-top:32px">We'll email you tracking information as soon as your order ships.</p>
    </div>
  `;
}

export function passwordResetEmail(args: { name: string; resetUrl: string }) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#FAFAF8">
      <h1 style="font-family:'Playfair Display',serif;color:#1a1a1a">GemStones ♦</h1>
      <h2>Hi ${args.name},</h2>
      <p>You requested to reset your password. Click the button below to set a new one — the link expires in 1 hour.</p>
      <a href="${args.resetUrl}" style="display:inline-block;background:#C9A84C;color:#fff;padding:12px 24px;border-radius:4px;text-decoration:none;margin:16px 0">Reset Password</a>
      <p style="color:#6B6B6B;font-size:13px">If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;
}

export function orderStatusEmail(args: { name: string; orderId: string; status: string }) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#FAFAF8">
      <h1 style="font-family:'Playfair Display',serif;color:#1a1a1a">GemStones ♦</h1>
      <h2>Hi ${args.name},</h2>
      <p>Your order <b>#${args.orderId.slice(0, 8)}</b> status is now: <b style="color:#C9A84C">${args.status}</b></p>
    </div>
  `;
}
