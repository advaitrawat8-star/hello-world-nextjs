"use client";

import { useMemo, useState } from "react";
import type { Card, Deck, Rating } from "@/lib/types";
import { isDue } from "@/lib/srs";
import type { MemoraStore } from "@/lib/useMemora";

interface Props {
  deck: Deck;
  store: MemoraStore;
  onExit: () => void;
}

const RATINGS: { key: Rating; label: string; hint: string }[] = [
  { key: "again", label: "Again", hint: "Forgot" },
  { key: "hard", label: "Hard", hint: "Tough" },
  { key: "good", label: "Good", hint: "Got it" },
  { key: "easy", label: "Easy", hint: "Too easy" },
];

export default function Study({ deck, store, onExit }: Props) {
  // Build the session queue once from cards due today.
  const initialQueue = useMemo(
    () => deck.cards.filter((c) => isDue(c)).map((c) => c.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [queue, setQueue] = useState<string[]>(initialQueue);
  const [showBack, setShowBack] = useState(false);
  const [done, setDone] = useState(0);

  // Always read the latest card state from the store.
  const liveDeck = store.getDeck(deck.id) || deck;
  const currentId = queue[0];
  const current: Card | undefined = liveDeck.cards.find((c) => c.id === currentId);

  const total = initialQueue.length;

  function rate(rating: Rating) {
    if (!current) return;
    store.reviewCard(deck.id, current.id, rating);
    setShowBack(false);
    setDone((d) => d + 1);
    setQueue((q) => {
      const [, ...rest] = q;
      // "Again" → requeue near the end so it comes back this session.
      if (rating === "again") return [...rest, current.id];
      return rest;
    });
  }

  if (total === 0) {
    return (
      <div className="page">
        <div className="container study-wrap">
          <div className="empty">
            <h2>🎉 Nothing due in this deck</h2>
            <p>You&apos;re all caught up. Come back when cards are scheduled for review.</p>
            <button className="btn btn-primary" onClick={onExit}>
              Back to dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) {
    const gained = done;
    return (
      <div className="page">
        <div className="container study-wrap">
          <div className="empty" style={{ borderStyle: "solid", borderColor: "var(--green)" }}>
            <h2>✅ Session complete!</h2>
            <p>
              You reviewed <strong>{gained}</strong> card{gained === 1 ? "" : "s"} in “{deck.title}”.
              Streak and XP updated.
            </p>
            <div className="row" style={{ justifyContent: "center" }}>
              <button className="btn btn-primary" onClick={onExit}>
                Back to dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progress = Math.round((done / (done + queue.length)) * 100);

  return (
    <div className="page">
      <div className="container study-wrap">
        <div className="row between" style={{ marginBottom: 14 }}>
          <button className="btn btn-ghost btn-sm" onClick={onExit}>
            ← Exit
          </button>
          <span className="dim small">{deck.title}</span>
        </div>

        <div className="progress" style={{ marginBottom: 8 }}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="study-progress">
          {done} done · {queue.length} left
        </div>

        <div
          className="flashcard"
          onClick={() => setShowBack((s) => !s)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setShowBack((s) => !s);
            }
          }}
        >
          <span className="side-label">{showBack ? "Answer" : "Question"}</span>
          {!showBack ? (
            <div className="content">{current.front}</div>
          ) : (
            <>
              <div className="content" style={{ fontSize: "1.1rem", color: "var(--muted)", marginBottom: 14 }}>
                {current.front}
              </div>
              <div className="back-content">{current.back}</div>
            </>
          )}
          <span className="tap-hint">{showBack ? "Rate your recall below" : "Tap to reveal answer"}</span>
        </div>

        {showBack && (
          <div className="rate-row">
            {RATINGS.map((r) => (
              <button
                key={r.key}
                className={`rate-btn ${r.key}`}
                onClick={() => rate(r.key)}
              >
                {r.label}
                <small>{r.hint}</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
