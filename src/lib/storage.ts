// localStorage-backed persistence layer. Namespaced under "memora.*".
// All access is guarded for SSR (typeof window check).

import type { Deck, Profile, Card } from "./types";
import { newCard } from "./srs";

const DECKS_KEY = "memora.decks";
const PROFILE_KEY = "memora.profile";

function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode — ignore */
  }
}

// ---------- Decks ----------

export function loadDecks(): Deck[] {
  return read<Deck[]>(DECKS_KEY, []);
}

export function saveDecks(decks: Deck[]): void {
  write(DECKS_KEY, decks);
}

export function createDeck(title: string, description: string): Deck {
  return {
    id: uid(),
    title: title.trim() || "Untitled deck",
    description: description.trim(),
    createdAt: new Date().toISOString(),
    cards: [],
  };
}

export function makeCard(front: string, back: string): Card {
  return newCard(front.trim(), back.trim(), uid());
}

// ---------- Profile ----------

const DEFAULT_PROFILE: Profile = {
  plan: "free",
  streak: 0,
  lastStudiedDate: null,
  xp: 0,
  aiGenerationsUsed: 0,
};

export function loadProfile(): Profile {
  return { ...DEFAULT_PROFILE, ...read<Partial<Profile>>(PROFILE_KEY, {}) };
}

export function saveProfile(p: Profile): void {
  write(PROFILE_KEY, p);
}

// ---------- Share codes ----------
// A deck is shared as a base64-encoded JSON of {title, description, cards:[{front,back}]}.

export function encodeDeck(deck: Deck): string {
  const payload = {
    t: deck.title,
    d: deck.description,
    c: deck.cards.map((c) => [c.front, c.back]),
  };
  const json = JSON.stringify(payload);
  if (typeof window === "undefined") return "";
  // Unicode-safe base64.
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeDeck(code: string): Deck | null {
  try {
    const json = decodeURIComponent(escape(atob(code.trim())));
    const payload = JSON.parse(json) as {
      t: string;
      d: string;
      c: [string, string][];
    };
    const deck = createDeck(payload.t, payload.d);
    deck.cards = payload.c.map(([front, back]) => makeCard(front, back));
    return deck;
  } catch {
    return null;
  }
}

export { uid };
