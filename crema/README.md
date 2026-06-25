# ☕ Crema — Dial in the perfect espresso shot

**The niche:** home‑espresso enthusiasts. People who own $500–$3,000 machines and
grinders and obsessively tweak *grind size · dose · yield · time* to chase a
better shot. It's a passionate, high‑intent, willing‑to‑pay hobby — and the core
pain (“my shot tastes sour/bitter, what do I change next?”) is perfectly suited
to an app.

Crema is a **dial‑in journal + smart coach**. You time your extraction, log the
numbers, rate the taste, and Crema tells you the single most important thing to
change for the next shot — then tracks your progress over time.

## What makes it more than a notes app

- **Live shot timer** with a target‑window indicator that turns gold → green →
  red as you pull.
- **The Dial‑In Coach** (`src/lib/coach.ts`) — a real recommendation engine.
  Given dose/yield/time + taste, it classifies the flow (gusher → choked),
  scores how dialed‑in the shot is (0–100), and returns a *prioritised* set of
  adjustments (grind finer/coarser, temp ±, ratio) with plain‑English reasoning.
- **Bean shelf** with roast‑date rest tracking (resting → peak → past‑peak).
- **Stats** — animated score trend, taste‑balance distribution, personal best.

## Tech

- **Expo SDK 56 + expo‑router** (file‑based navigation, typed modals).
- **react‑native‑reanimated 4** for the animations (entrances, the animated
  score ring, bar charts, button press physics).
- **Local‑first**: all data persists to AsyncStorage, so the app is fully
  functional offline. The coach runs on‑device.
- **expo‑linear‑gradient / expo‑blur / expo‑haptics** for the premium feel.

## Pricing (built into the paywall)

| Plan | Price | Notes |
|------|-------|-------|
| Free | $0 | 15 shots of history, 2 beans, basic coach |
| Pro Monthly | **$4.99 / mo** | everything unlocked |
| Pro Yearly | **$29.99 / yr** | ~$2.50/mo · *Save 50%* |
| Pro Lifetime | **$79.99 once** | *Best value* |

These are tuned for a passionate hobby audience (compare: paid espresso utility
apps sit around $3–6/mo). The free tier is generous enough to get hooked; Pro
unlocks the recipe vault, full history, advanced analytics and cloud sync.

## Run it

```bash
cd crema
npm install
npx expo start        # scan the QR with Expo Go (phone on the same Wi‑Fi)
```

The backend lives in [`../server`](../server) — a dependency‑free Node API that
mirrors the coach engine and adds cloud sync. Point the app at it by setting
`EXPO_PUBLIC_API_URL` before `expo start`.
