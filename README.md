# 🧠 Memora — AI spaced-repetition flashcards

Turn any topic or your messy notes into review-ready flashcards, then build a
daily study habit with spaced repetition, streaks, and progress tracking.

Built with **Next.js 15 (App Router)**, **React 19**, and **TypeScript**, and
deployable on **Webflow Cloud / Cloudflare** via OpenNext.

---

## ✨ Features (MVP)

1. **AI deck generation** — type a topic or paste notes and get flashcards.
   Uses the Anthropic API when configured, with a **deterministic offline
   generator** fallback so it works with zero credentials.
2. **Spaced-repetition study** — an SM-2-lite scheduler with Again / Hard /
   Good / Easy ratings shows each card right before you'd forget it.
3. **Streaks, XP & progress** — daily streak, experience points, due counts,
   and mastery tracking.
4. **Deck management** — multiple decks; add, edit, and delete cards.
5. **Freemium paywall** — free tier (3 decks / 5 AI generations) with a Pro
   upgrade via **Razorpay (India)** or **Stripe (global)**.
6. **Shareable decks** — export any deck as a portable share code and import
   decks from friends.

All study data is stored **locally in the browser** (`localStorage`), so the
app needs no database to run.

---

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build / start:

```bash
npm run build
npm run start
```

The app is fully functional out of the box — no keys required (AI uses the
offline generator; payments run in demo mode and simulate a successful
upgrade).

---

## 🔑 Configuration

Copy `.env.example` to `.env.local` and fill in only what you need:

| Variable | Purpose | Without it |
|----------|---------|------------|
| `ANTHROPIC_API_KEY` | Real AI flashcard generation | Offline generator is used |
| `ANTHROPIC_MODEL` | Override the Claude model | Sensible default |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Live INR payments | Demo upgrade |
| `STRIPE_SECRET_KEY` / `STRIPE_PRICE_ID` / `APP_URL` | Live USD payments | Demo upgrade |

On Webflow Cloud / Cloudflare, set these as environment variables / secrets for
the worker (e.g. via `wrangler secret put` or `.dev.vars` locally).

---

## 🏗️ Project structure

```
src/
  app/
    api/generate/route.ts          # AI generation (Anthropic + fallback)
    api/checkout/route.ts          # Razorpay order / Stripe session
    api/payment/verify/route.ts    # Razorpay signature verification
    page.tsx, layout.tsx, globals.css
  components/
    App.tsx        # shell, routing, dashboard, landing
    Generator.tsx  # AI deck builder
    Study.tsx      # spaced-repetition session
    DeckDetail.tsx # card management + sharing
    Pricing.tsx    # paywall + checkout
  lib/
    types.ts, srs.ts, fallback.ts, storage.ts, useMemora.ts, payments.ts
```

---

## ☁️ Deploy

This repo is preconfigured for Webflow Cloud (`npm run deploy`) and Cloudflare
(`npm run preview`) via OpenNext. The API routes use the edge runtime and call
payment/AI providers over `fetch`, so they run on Workers without Node SDKs.
