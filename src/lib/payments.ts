"use client";

// Client-side payment orchestration for the Pro upgrade.
// Talks to /api/checkout and (for Razorpay) loads the checkout widget.
// Falls back to a simulated success when the backend reports demo mode.

import { PRO_PRICE } from "./types";

export type Provider = "razorpay" | "stripe";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

// Minimal typing for the injected Razorpay global.
interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (r: RazorpayResponse) => void;
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
}
interface RazorpayInstance {
  open: () => void;
}
declare global {
  interface Window {
    Razorpay?: new (opts: RazorpayOptions) => RazorpayInstance;
  }
}

function loadScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export interface UpgradeResult {
  ok: boolean;
  demo: boolean;
  message?: string;
}

// Returns a promise that resolves once payment succeeds (or demo upgrade done).
export async function startUpgrade(provider: Provider): Promise<UpgradeResult> {
  const res = await fetch(`/api/checkout?provider=${provider}`, {
    method: "POST",
  });
  const data = (await res.json()) as {
    demo?: boolean;
    message?: string;
    error?: string;
    url?: string;
    keyId?: string;
    orderId?: string;
    amount?: number;
    currency?: string;
  };

  if (!res.ok) {
    return { ok: false, demo: false, message: data?.error || "Checkout failed" };
  }

  // Demo mode — no real keys configured. Simulate a successful upgrade.
  if (data.demo) {
    return {
      ok: true,
      demo: true,
      message: data.message || "Demo upgrade applied (no live keys configured).",
    };
  }

  if (provider === "stripe") {
    // Redirect to Stripe Checkout.
    if (data.url) {
      window.location.href = data.url as string;
      return { ok: true, demo: false };
    }
    return { ok: false, demo: false, message: "No Stripe URL returned" };
  }

  // Razorpay — open the widget.
  const loaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
  if (!loaded || !window.Razorpay) {
    return { ok: false, demo: false, message: "Could not load Razorpay" };
  }

  return new Promise<UpgradeResult>((resolve) => {
    const rzp = new window.Razorpay!({
      key: data.keyId ?? "",
      amount: data.amount ?? 0,
      currency: data.currency ?? "INR",
      name: "Memora Pro",
      description: `Memora Pro — ₹${PRO_PRICE.inr}/month`,
      order_id: data.orderId ?? "",
      theme: { color: "#7c5cff" },
      handler: async (r) => {
        // Verify the signature server-side.
        const v = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(r),
        });
        const vd = (await v.json()) as { valid?: boolean };
        resolve({
          ok: !!vd.valid,
          demo: false,
          message: vd.valid ? "Payment verified" : "Verification failed",
        });
      },
      modal: { ondismiss: () => resolve({ ok: false, demo: false, message: "Payment cancelled" }) },
    });
    rzp.open();
  });
}
