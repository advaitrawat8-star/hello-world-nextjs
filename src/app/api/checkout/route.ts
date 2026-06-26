// POST /api/checkout?provider=razorpay|stripe
// Creates a payment order/session for the Memora Pro upgrade.
//
// Credentials are read from env vars. When they are absent the route returns
// { demo: true } so the upgrade flow is fully testable without real keys.
//
//   Razorpay:  RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
//   Stripe:    STRIPE_SECRET_KEY, STRIPE_PRICE_ID (optional), APP_URL

import { NextResponse } from "next/server";
import { PRO_PRICE } from "@/lib/types";

export const runtime = "edge";

async function createRazorpayOrder() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json({
      demo: true,
      provider: "razorpay",
      message:
        "Demo mode: set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable live payments.",
    });
  }

  const auth = btoa(`${keyId}:${keySecret}`);
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      amount: PRO_PRICE.inr * 100, // paise
      currency: "INR",
      receipt: `memora_pro_${Date.now()}`,
      notes: { product: "Memora Pro (monthly)" },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    return NextResponse.json(
      { error: "Razorpay order creation failed", detail },
      { status: 502 }
    );
  }

  const order = (await res.json()) as { id: string; amount: number; currency: string };
  return NextResponse.json({
    demo: false,
    provider: "razorpay",
    keyId, // publishable; safe for the client checkout widget
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
  });
}

async function createStripeSession() {
  const secret = process.env.STRIPE_SECRET_KEY;
  const appUrl = process.env.APP_URL || "http://localhost:3000";

  if (!secret) {
    return NextResponse.json({
      demo: true,
      provider: "stripe",
      message:
        "Demo mode: set STRIPE_SECRET_KEY to enable live payments.",
    });
  }

  // Build a Checkout Session via the Stripe REST API (edge-compatible).
  const form = new URLSearchParams();
  form.set("mode", "subscription");
  form.set("success_url", `${appUrl}/?upgrade=success`);
  form.set("cancel_url", `${appUrl}/?upgrade=cancel`);

  const priceId = process.env.STRIPE_PRICE_ID;
  if (priceId) {
    form.set("line_items[0][price]", priceId);
    form.set("line_items[0][quantity]", "1");
  } else {
    // Inline price if no pre-created Price object is supplied.
    form.set("line_items[0][price_data][currency]", "usd");
    form.set("line_items[0][price_data][product_data][name]", "Memora Pro");
    form.set("line_items[0][price_data][recurring][interval]", "month");
    form.set(
      "line_items[0][price_data][unit_amount]",
      String(PRO_PRICE.usd * 100)
    );
    form.set("line_items[0][quantity]", "1");
  }

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      authorization: `Bearer ${secret}`,
    },
    body: form.toString(),
  });

  if (!res.ok) {
    const detail = await res.text();
    return NextResponse.json(
      { error: "Stripe session creation failed", detail },
      { status: 502 }
    );
  }

  const session = (await res.json()) as { id: string; url: string };
  return NextResponse.json({
    demo: false,
    provider: "stripe",
    sessionId: session.id,
    url: session.url,
  });
}

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const provider = searchParams.get("provider") === "stripe" ? "stripe" : "razorpay";
  try {
    return provider === "stripe"
      ? await createStripeSession()
      : await createRazorpayOrder();
  } catch (err) {
    return NextResponse.json(
      { error: "Checkout failed", detail: String(err) },
      { status: 500 }
    );
  }
}
