"use client";

import { useCallback, useEffect, useState } from "react";
import type { Card, Deck, GeneratedCard, Profile, Rating } from "./types";
import { FREE_LIMITS } from "./types";
import {
  createDeck as makeDeck,
  loadDecks,
  loadProfile,
  makeCard,
  saveDecks,
  saveProfile,
} from "./storage";
import { addDays, isDue, isMastered, review, todayISO } from "./srs";

export interface MemoraStore {
  ready: boolean;
  decks: Deck[];
  profile: Profile;
  // derived
  dueCount: (deck: Deck) => number;
  totalDue: number;
  canCreateDeck: boolean;
  canUseAI: boolean;
  // deck actions
  addDeck: (title: string, description: string, cards?: GeneratedCard[]) => Deck;
  deleteDeck: (id: string) => void;
  getDeck: (id: string) => Deck | undefined;
  addCard: (deckId: string, front: string, back: string) => void;
  updateCard: (deckId: string, cardId: string, front: string, back: string) => void;
  deleteCard: (deckId: string, cardId: string) => void;
  importDeck: (deck: Deck) => void;
  // study
  reviewCard: (deckId: string, cardId: string, rating: Rating) => void;
  // ai usage / billing
  noteAIUsed: () => void;
  upgradeToPro: () => void;
}

export function useMemora(): MemoraStore {
  const [ready, setReady] = useState(false);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [profile, setProfile] = useState<Profile>({
    plan: "free",
    streak: 0,
    lastStudiedDate: null,
    xp: 0,
    aiGenerationsUsed: 0,
  });

  // Hydrate from localStorage on mount.
  useEffect(() => {
    setDecks(loadDecks());
    setProfile(loadProfile());
    setReady(true);
  }, []);

  // Persist on change (after hydration).
  useEffect(() => {
    if (ready) saveDecks(decks);
  }, [decks, ready]);
  useEffect(() => {
    if (ready) saveProfile(profile);
  }, [profile, ready]);

  const dueCount = useCallback(
    (deck: Deck) => deck.cards.filter((c) => isDue(c)).length,
    []
  );

  const totalDue = decks.reduce((n, d) => n + dueCount(d), 0);

  const isPro = profile.plan === "pro";
  const canCreateDeck = isPro || decks.length < FREE_LIMITS.maxDecks;
  const canUseAI =
    isPro || profile.aiGenerationsUsed < FREE_LIMITS.maxAiGenerations;

  const addDeck = useCallback(
    (title: string, description: string, cards: GeneratedCard[] = []) => {
      const deck = makeDeck(title, description);
      deck.cards = cards.map((c) => makeCard(c.front, c.back));
      setDecks((prev) => [deck, ...prev]);
      return deck;
    },
    []
  );

  const deleteDeck = useCallback((id: string) => {
    setDecks((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const getDeck = useCallback(
    (id: string) => decks.find((d) => d.id === id),
    [decks]
  );

  const addCard = useCallback((deckId: string, front: string, back: string) => {
    if (!front.trim() || !back.trim()) return;
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId ? { ...d, cards: [...d.cards, makeCard(front, back)] } : d
      )
    );
  }, []);

  const updateCard = useCallback(
    (deckId: string, cardId: string, front: string, back: string) => {
      setDecks((prev) =>
        prev.map((d) =>
          d.id === deckId
            ? {
                ...d,
                cards: d.cards.map((c) =>
                  c.id === cardId ? { ...c, front, back } : c
                ),
              }
            : d
        )
      );
    },
    []
  );

  const deleteCard = useCallback((deckId: string, cardId: string) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
          : d
      )
    );
  }, []);

  const importDeck = useCallback((deck: Deck) => {
    setDecks((prev) => [deck, ...prev]);
  }, []);

  // Update the daily streak when the user studies.
  const bumpStreak = useCallback(() => {
    setProfile((p) => {
      const today = todayISO();
      if (p.lastStudiedDate === today) return p; // already counted
      const yesterday = addDays(today, -1);
      const streak = p.lastStudiedDate === yesterday ? p.streak + 1 : 1;
      return { ...p, streak, lastStudiedDate: today };
    });
  }, []);

  const reviewCard = useCallback(
    (deckId: string, cardId: string, rating: Rating) => {
      setDecks((prev) =>
        prev.map((d) => {
          if (d.id !== deckId) return d;
          return {
            ...d,
            cards: d.cards.map((c) =>
              c.id === cardId ? review(c, rating) : c
            ),
          };
        })
      );
      // Award XP and update streak.
      const gain = rating === "again" ? 1 : rating === "easy" ? 5 : 3;
      setProfile((p) => ({ ...p, xp: p.xp + gain }));
      bumpStreak();
    },
    [bumpStreak]
  );

  const noteAIUsed = useCallback(() => {
    setProfile((p) => ({ ...p, aiGenerationsUsed: p.aiGenerationsUsed + 1 }));
  }, []);

  const upgradeToPro = useCallback(() => {
    setProfile((p) => ({ ...p, plan: "pro" }));
  }, []);

  return {
    ready,
    decks,
    profile,
    dueCount,
    totalDue,
    canCreateDeck,
    canUseAI,
    addDeck,
    deleteDeck,
    getDeck,
    addCard,
    updateCard,
    deleteCard,
    importDeck,
    reviewCard,
    noteAIUsed,
    upgradeToPro,
  };
}

export { isMastered };
export type { Card, Deck, Profile };
