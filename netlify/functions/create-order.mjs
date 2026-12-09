const FEE_PAISE = 5000; // Rs 500. Set here so users cannot change it.

export default async (req) => {
  if (req.method !== "POST") return Response.json({ error: "POST only" }, { status: 405 });

  const d = await req.json().catch(() => ({}));
  const fields = ["name", "email", "phone", "department", "college"];
  if (fields.some((f) => !String(d[f] || "").trim()))
    return Response.json({ error: "Please fill all fields" }, { status: 400 });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${keyId}:${secret}`).toString("base64"),
    },
    body: JSON.stringify({
      amount: FEE_PAISE,
      currency: "INR",
      receipt: "ws_" + Date.now(),
      notes: Object.fromEntries(fields.map((f) => [f, String(d[f]).slice(0, 250)])),
    }),
  });
  const order = await res.json();
  if (!res.ok) {
    console.error(order);
    return Response.json({ error: "Could not start payment: " + (order.error?.description || JSON.stringify(order)) + " | keyId set: " + Boolean(keyId) + ", secret set: " + Boolean(secret) }, { status: 502 });
  }
  return Response.json({ keyId, orderId: order.id, amount: order.amount });
};

export const config = { path: "/api/create-order" };
