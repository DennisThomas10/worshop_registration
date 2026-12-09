import { createHmac, timingSafeEqual } from "node:crypto";

export default async (req) => {
  if (req.method !== "POST") return Response.json({ error: "POST only" }, { status: 405 });

  const d = await req.json().catch(() => ({}));
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${d.razorpay_order_id}|${d.razorpay_payment_id}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(d.razorpay_signature || ""));
  if (a.length !== b.length || !timingSafeEqual(a, b))
    return Response.json({ error: "Invalid signature" }, { status: 400 });

  return Response.json({ ok: true });
};

export const config = { path: "/api/verify-payment" };
