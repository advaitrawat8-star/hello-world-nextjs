// SM-2-lite spaced-repetition scheduler.
// Based on the classic SuperMemo SM-2 algorithm, simplified for a 4-button UI.

import type { Card, Rating } from "./types";

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isDue(card: Card, on: string = todayISO()): boolean {
  return card.dueDate <= on;
}

// Quality mapping for the four review buttons.
const QUALITY: Record<Rating, number> = {
  again: 0,
  hard: 3,
  good: 4,
  easy: 5,
};

// Returns a NEW card object with updated scheduling state.
export function review(card: Card, rating: Rating): Card {
  const q = QUALITY[rating];
  const next: Card = { ...card };

  if (q < 3) {
    // Lapse: reset interval, schedule for today/tomorrow.
    next.reps = 0;
    next.lapses = card.lapses + 1;
    next.intervalDays = 0;
    next.dueDate = todayISO(); // re-show in the same session
  } else {
    next.reps = card.reps + 1;
    if (next.reps === 1) {
      next.intervalDays = 1;
    } else if (next.reps === 2) {
      next.intervalDays = 3;
    } else {
      next.intervalDays = Math.round(card.intervalDays * card.ease);
    }
    // Easy bonus.
    if (rating === "easy") {
      next.intervalDays = Math.round(next.intervalDays * 1.3) || 1;
    }
    next.dueDate = addDays(todayISO(), Math.max(1, next.intervalDays));
  }

  // Update easiness factor (clamped to a sane floor).
  next.ease = Math.max(
    1.3,
    card.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  );

  return next;
}

export function newCard(front: string, back: string, id: string): Card {
  return {
    id,
    front,
    back,
    ease: 2.5,
    intervalDays: 0,
    dueDate: todayISO(),
    reps: 0,
    lapses: 0,
  };
}

// "Mastered" = reviewed enough times with a long interval.
export function isMastered(card: Card): boolean {
  return card.reps >= 3 && card.intervalDays >= 7;
}
