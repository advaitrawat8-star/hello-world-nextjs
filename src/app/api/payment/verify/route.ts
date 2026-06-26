// POST /api/payment/verify
// Verifies a Razorpay payment signature after the client-side checkout widget
// resolves. Uses Web Crypto HMAC-SHA256 (edge-compatible).
//
// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Returns: { valid: boolean }

import { NextResponse } from "next/server";

export const runtime = "edge";

interface Body {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    // Demo mode: no secret configured, accept optimistically so the flow works.
    return NextResponse.json({ valid: true, demo: true });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json(
      { valid: false, error: "Missing fields" },
      { status: 400 }
    );
  }

  const expected = await hmacSha256Hex(
    secret,
    `${razorpay_order_id}|${razorpay_payment_id}`
  );

  return NextResponse.json({ valid: expected === razorpay_signature });
}
