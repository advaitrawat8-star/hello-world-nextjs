"use client";

import { useState } from "react";
import type { GeneratedCard } from "@/lib/types";
import { FREE_LIMITS } from "@/lib/types";
import type { MemoraStore } from "@/lib/useMemora";

interface Props {
  store: MemoraStore;
  onCreated: (deckId: string) => void;
  onNeedUpgrade: () => void;
  toast: (msg: string) => void;
}

export default function Generator({ store, onCreated, onNeedUpgrade, toast }: Props) {
  const [mode, setMode] = useState<"topic" | "notes">("topic");
  const [input, setInput] = useState("");
  const [count, setCount] = useState(10);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<GeneratedCard[] | null>(null);
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);

  const remaining =
    store.profile.plan === "pro"
      ? Infinity
      : FREE_LIMITS.maxAiGenerations - store.profile.aiGenerationsUsed;

  async function handleGenerate() {
    if (!input.trim()) {
      toast("Enter a topic or paste some notes first.");
      return;
    }
    if (!store.canUseAI) {
      onNeedUpgrade();
      return;
    }
    setLoading(true);
    setPreview(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input, mode, count }),
      });
      const data = (await res.json()) as {
        cards?: GeneratedCard[];
        source?: "ai" | "fallback";
        error?: string;
      };
      if (!res.ok) {
        toast(data?.error || "Generation failed.");
        return;
      }
      setPreview(data.cards ?? []);
      setSource(data.source ?? "fallback");
      store.noteAIUsed();
      if (!title) {
        setTitle(
          mode === "topic"
            ? input.trim().slice(0, 60)
            : "Notes deck — " + new Date().toLocaleDateString()
        );
      }
    } catch {
      toast("Network error generating cards.");
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (!preview || !preview.length) return;
    if (!store.canCreateDeck) {
      onNeedUpgrade();
      return;
    }
    const deck = store.addDeck(title || "Untitled deck", mode === "topic" ? input.trim() : "", preview);
    toast(`Created “${deck.title}” with ${deck.cards.length} cards.`);
    onCreated(deck.id);
  }

  function editPreview(i: number, key: "front" | "back", value: string) {
    setPreview((prev) =>
      prev ? prev.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)) : prev
    );
  }

  function removePreview(i: number) {
    setPreview((prev) => (prev ? prev.filter((_, idx) => idx !== i) : prev));
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 760 }}>
        <h1>✨ Generate a deck with AI</h1>
        <p className="dim">
          Describe a topic or paste your notes — Memora turns it into review-ready
          flashcards.{" "}
          {store.profile.plan !== "pro" && (
            <strong>
              {remaining > 0
                ? `${remaining} free AI generation${remaining === 1 ? "" : "s"} left.`
                : "No free AI generations left."}
            </strong>
          )}
        </p>

        <div className="card stack" style={{ marginTop: 18 }}>
          <div className="seg" style={{ alignSelf: "flex-start" }}>
            <button
              className={mode === "topic" ? "active" : ""}
              onClick={() => setMode("topic")}
            >
              From a topic
            </button>
            <button
              className={mode === "notes" ? "active" : ""}
              onClick={() => setMode("notes")}
            >
              From my notes
            </button>
          </div>

          <div className="field">
            <label>{mode === "topic" ? "Topic" : "Your notes"}</label>
            {mode === "topic" ? (
              <input
                type="text"
                placeholder="e.g. Photosynthesis, Indian Constitution, React hooks"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            ) : (
              <textarea
                placeholder="Paste your notes here. Lines like 'Term: definition' work great."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            )}
          </div>

          <div className="row wrap" style={{ gap: 18 }}>
            <div style={{ width: 140 }}>
              <label>Cards</label>
              <input
                type="number"
                min={3}
                max={20}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              />
            </div>
            <div className="spacer" />
            <button
              className="btn btn-primary btn-lg"
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? "Generating…" : "✨ Generate cards"}
            </button>
          </div>
        </div>

        {preview && (
          <div style={{ marginTop: 26 }}>
            <div className="section-title">
              <h2 style={{ margin: 0 }}>Preview ({preview.length})</h2>
              <span className="chip">
                {source === "ai" ? "AI-generated" : "Offline generator"}
              </span>
            </div>

            <div className="field">
              <label>Deck title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Deck title"
              />
            </div>

            <div className="cardlist">
              {preview.map((c, i) => (
                <div className="card-row" key={i}>
                  <textarea
                    style={{ minHeight: 60 }}
                    value={c.front}
                    onChange={(e) => editPreview(i, "front", e.target.value)}
                  />
                  <textarea
                    style={{ minHeight: 60 }}
                    value={c.back}
                    onChange={(e) => editPreview(i, "back", e.target.value)}
                  />
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removePreview(i)}
                    aria-label="Remove card"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="row" style={{ marginTop: 18 }}>
              <button className="btn btn-primary btn-lg" onClick={handleSave}>
                Save deck ({preview.length} cards)
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => setPreview(null)}
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
