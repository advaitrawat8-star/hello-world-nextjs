"use client";

import { useState } from "react";
import { FREE_LIMITS, PRO_PRICE } from "@/lib/types";
import { startUpgrade, type Provider } from "@/lib/payments";
import type { MemoraStore } from "@/lib/useMemora";

interface Props {
  store: MemoraStore;
  toast: (msg: string) => void;
  reason?: string | null;
}

export default function Pricing({ store, toast, reason }: Props) {
  const [provider, setProvider] = useState<Provider>("razorpay");
  const [busy, setBusy] = useState(false);

  const isPro = store.profile.plan === "pro";

  async function upgrade() {
    if (isPro) return;
    setBusy(true);
    try {
      const result = await startUpgrade(provider);
      if (result.ok) {
        store.upgradeToPro();
        toast(
          result.demo
            ? "🎉 Pro unlocked (demo mode — plug in live keys to charge real money)."
            : "🎉 Welcome to Memora Pro!"
        );
      } else if (result.message) {
        toast(result.message);
      }
    } catch {
      toast("Something went wrong starting checkout.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="center" style={{ marginBottom: 8 }}>
          <span className="eyebrow">Pricing</span>
          <h1>Study without limits</h1>
          <p className="dim" style={{ maxWidth: 520, margin: "0 auto" }}>
            {reason
              ? reason
              : "Upgrade to Memora Pro for unlimited decks and AI generations."}
          </p>
        </div>

        {isPro && (
          <div className="banner" style={{ justifyContent: "center", maxWidth: 520, margin: "0 auto 24px" }}>
            ✅ You&apos;re on <strong>&nbsp;Pro</strong>. Thanks for supporting Memora!
          </div>
        )}

        <div className="pay-toggle">
          <div className="seg">
            <button
              className={provider === "razorpay" ? "active" : ""}
              onClick={() => setProvider("razorpay")}
            >
              🇮🇳 Pay in INR (Razorpay)
            </button>
            <button
              className={provider === "stripe" ? "active" : ""}
              onClick={() => setProvider("stripe")}
            >
              🌍 Pay in USD (Stripe)
            </button>
          </div>
        </div>

        <div className="price-grid">
          <div className="card price-card">
            <div>
              <h3>Free</h3>
              <div className="amount">
                ₹0 <small>/ forever</small>
              </div>
            </div>
            <ul className="price-list">
              <li>Up to {FREE_LIMITS.maxDecks} decks</li>
              <li>{FREE_LIMITS.maxAiGenerations} AI generations</li>
              <li>Spaced-repetition review</li>
              <li>Streaks &amp; progress</li>
              <li>Deck sharing</li>
            </ul>
            <button className="btn btn-ghost btn-block" disabled>
              {isPro ? "Downgraded features" : "Current plan"}
            </button>
          </div>

          <div className="card price-card featured">
            <span className="plan-badge pro" style={{ position: "absolute", top: 18, right: 18 }}>
              Best value
            </span>
            <div>
              <h3>Pro</h3>
              <div className="amount">
                {provider === "razorpay" ? `₹${PRO_PRICE.inr}` : `$${PRO_PRICE.usd}`}{" "}
                <small>/ month</small>
              </div>
            </div>
            <ul className="price-list">
              <li><strong>Unlimited</strong> decks</li>
              <li><strong>Unlimited</strong> AI generations</li>
              <li>Priority AI model</li>
              <li>Everything in Free</li>
              <li>Support an indie maker ♥</li>
            </ul>
            <button
              className="btn btn-primary btn-block btn-lg"
              onClick={upgrade}
              disabled={busy || isPro}
            >
              {isPro ? "You're Pro ✓" : busy ? "Starting checkout…" : "Upgrade to Pro"}
            </button>
            <p className="small muted center" style={{ margin: 0 }}>
              Secure checkout via {provider === "razorpay" ? "Razorpay" : "Stripe"}.
              Cancel anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
