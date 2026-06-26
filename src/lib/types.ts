// Core domain types for Memora — AI spaced-repetition study companion.

export interface Card {
  id: string;
  front: string;
  back: string;
  // SM-2-lite scheduling state
  ease: number; // easiness factor, starts 2.5
  intervalDays: number; // current interval in days
  dueDate: string; // ISO date string (yyyy-mm-dd)
  reps: number; // successful reps in a row
  lapses: number; // times forgotten
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  cards: Card[];
}

export type Plan = "free" | "pro";

export interface Profile {
  plan: Plan;
  streak: number;
  lastStudiedDate: string | null; // ISO date
  xp: number;
  aiGenerationsUsed: number;
}

export type Rating = "again" | "hard" | "good" | "easy";

export interface GeneratedCard {
  front: string;
  back: string;
}

// Limits for the free tier.
export const FREE_LIMITS = {
  maxDecks: 3,
  maxAiGenerations: 5,
};

export const PRO_PRICE = {
  inr: 299, // ₹ per month
  usd: 5, // $ per month
};
