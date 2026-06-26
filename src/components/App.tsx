"use client";

import { useCallback, useEffect, useState } from "react";
import { useMemora } from "@/lib/useMemora";
import { isDue, isMastered } from "@/lib/srs";
import { decodeDeck } from "@/lib/storage";
import { FREE_LIMITS } from "@/lib/types";
import Generator from "./Generator";
import Study from "./Study";
import DeckDetail from "./DeckDetail";
import Pricing from "./Pricing";

type View =
  | { name: "dashboard" }
  | { name: "generate" }
  | { name: "deck"; id: string }
  | { name: "study"; id: string }
  | { name: "pricing"; reason?: string };

export default function App() {
  const store = useMemora();
  const [view, setView] = useState<View>({ name: "dashboard" });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [importCode, setImportCode] = useState("");

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Handle Stripe redirect callback (?upgrade=success).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const upgrade = params.get("upgrade");
    if (upgrade === "success") {
      store.upgradeToPro();
      toast("🎉 Welcome to Memora Pro!");
      window.history.replaceState({}, "", window.location.pathname);
    } else if (upgrade === "cancel") {
      toast("Checkout cancelled.");
      window.history.replaceState({}, "", window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready]);

  const goPricing = useCallback(
    (reason?: string) => setView({ name: "pricing", reason }),
    []
  );

  function handleImport() {
    const deck = decodeDeck(importCode);
    if (!deck) {
      toast("Invalid share code.");
      return;
    }
    if (!store.canCreateDeck) {
      setShowImport(false);
      goPricing("You've hit the free deck limit. Go Pro for unlimited decks.");
      return;
    }
    store.importDeck(deck);
    setShowImport(false);
    setImportCode("");
    toast(`Imported “${deck.title}” (${deck.cards.length} cards).`);
  }

  if (!store.ready) {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <div className="dim">Loading Memora…</div>
      </div>
    );
  }

  const { profile, decks, totalDue } = store;

  return (
    <>
      {/* Top bar */}
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand" onClick={() => setView({ name: "dashboard" })}>
            <span className="logo-mark">🧠</span>
            Memora
          </div>
          <div className="topbar-actions">
            <span className="streak-pill" title="Daily streak">
              🔥 {profile.streak}
            </span>
            <span className="streak-pill" title="Experience points">
              ⭐ {profile.xp}
            </span>
            <span
              className={`plan-badge ${profile.plan}`}
              style={{ cursor: "pointer" }}
              onClick={() => setView({ name: "pricing" })}
            >
              {profile.plan}
            </span>
          </div>
        </div>
      </header>

      {/* Views */}
      {view.name === "generate" && (
        <Generator
          store={store}
          toast={toast}
          onNeedUpgrade={() =>
            goPricing("You've used all your free AI generations. Go Pro for unlimited.")
          }
          onCreated={(id) => setView({ name: "deck", id })}
        />
      )}

      {view.name === "pricing" && (
        <Pricing store={store} toast={toast} reason={view.reason} />
      )}

      {view.name === "deck" &&
        (() => {
          const deck = store.getDeck(view.id);
          if (!deck) return <NotFound onBack={() => setView({ name: "dashboard" })} />;
          return (
            <DeckDetail
              deck={deck}
              store={store}
              toast={toast}
              onStudy={() => setView({ name: "study", id: deck.id })}
              onBack={() => setView({ name: "dashboard" })}
            />
          );
        })()}

      {view.name === "study" &&
        (() => {
          const deck = store.getDeck(view.id);
          if (!deck) return <NotFound onBack={() => setView({ name: "dashboard" })} />;
          return (
            <Study
              deck={deck}
              store={store}
              onExit={() => setView({ name: "deck", id: deck.id })}
            />
          );
        })()}

      {view.name === "dashboard" && (
        <Dashboard
          store={store}
          onGenerate={() => setView({ name: "generate" })}
          onOpenDeck={(id) => setView({ name: "deck", id })}
          onStudy={(id) => setView({ name: "study", id })}
          onImport={() => setShowImport(true)}
          onPricing={() => setView({ name: "pricing" })}
        />
      )}

      {/* Import modal */}
      {showImport && (
        <div className="modal-overlay" onClick={() => setShowImport(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>📥 Import a deck</h2>
            <p className="dim">Paste a share code from a friend.</p>
            <textarea
              value={importCode}
              onChange={(e) => setImportCode(e.target.value)}
              placeholder="Paste share code here…"
            />
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn btn-primary" onClick={handleImport}>
                Import
              </button>
              <button className="btn btn-ghost" onClick={() => setShowImport(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="container">
          Memora · AI spaced-repetition flashcards · {decks.length} deck
          {decks.length === 1 ? "" : "s"} · {totalDue} due today
        </div>
      </footer>

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="page">
      <div className="container">
        <div className="empty">
          <h2>Deck not found</h2>
          <button className="btn btn-primary" onClick={onBack}>
            Back to dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

interface DashProps {
  store: ReturnType<typeof useMemora>;
  onGenerate: () => void;
  onOpenDeck: (id: string) => void;
  onStudy: (id: string) => void;
  onImport: () => void;
  onPricing: () => void;
}

function Dashboard({
  store,
  onGenerate,
  onOpenDeck,
  onStudy,
  onImport,
  onPricing,
}: DashProps) {
  const { decks, profile, totalDue } = store;
  const allCards = decks.reduce((n, d) => n + d.cards.length, 0);
  const mastered = decks.reduce(
    (n, d) => n + d.cards.filter(isMastered).length,
    0
  );

  // Landing hero for brand-new users with no decks.
  if (decks.length === 0) {
    return (
      <main>
        <section className="container hero">
          <span className="eyebrow">AI spaced-repetition flashcards</span>
          <h1>Learn anything. Make it stick.</h1>
          <p className="sub">
            Turn any topic or your messy notes into smart flashcards in seconds.
            Memora schedules each card at the perfect moment so you remember more
            with less cramming.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary btn-lg" onClick={onGenerate}>
              ✨ Create my first deck
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onImport}>
              📥 Import a shared deck
            </button>
          </div>

          <div className="feature-grid">
            <div className="card">
              <div className="ic">✨</div>
              <h3>AI deck builder</h3>
              <p>Type a topic or paste notes — get review-ready cards instantly.</p>
            </div>
            <div className="card">
              <div className="ic">🔁</div>
              <h3>Spaced repetition</h3>
              <p>A proven SM-2 schedule shows cards right before you&apos;d forget.</p>
            </div>
            <div className="card">
              <div className="ic">🔥</div>
              <h3>Streaks &amp; XP</h3>
              <p>Build a daily habit and watch your knowledge compound.</p>
            </div>
            <div className="card">
              <div className="ic">🔗</div>
              <h3>Share decks</h3>
              <p>Send a deck to friends or classmates with one code.</p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container">
        <div className="row between wrap" style={{ marginBottom: 22, gap: 12 }}>
          <div>
            <h1 style={{ marginBottom: 4 }}>Your dashboard</h1>
            <p className="dim" style={{ margin: 0 }}>
              {totalDue > 0
                ? `${totalDue} card${totalDue === 1 ? "" : "s"} ready to review.`
                : "You're all caught up. Nice work!"}
            </p>
          </div>
          <div className="row wrap">
            <button className="btn btn-ghost" onClick={onImport}>
              📥 Import
            </button>
            <button className="btn btn-primary" onClick={onGenerate}>
              ✨ New deck
            </button>
          </div>
        </div>

        <div className="stat-row">
          <div className="stat">
            <div className="v brand">{totalDue}</div>
            <div className="l">Due today</div>
          </div>
          <div className="stat">
            <div className="v">{decks.length}</div>
            <div className="l">Decks</div>
          </div>
          <div className="stat">
            <div className="v accent">{allCards}</div>
            <div className="l">Total cards</div>
          </div>
          <div className="stat">
            <div className="v green">{mastered}</div>
            <div className="l">Mastered</div>
          </div>
        </div>

        {profile.plan === "free" && (
          <div className="banner">
            <span>
              Free plan · {decks.length}/{FREE_LIMITS.maxDecks} decks ·{" "}
              {profile.aiGenerationsUsed}/{FREE_LIMITS.maxAiGenerations} AI
              generations used.
            </span>
            <span className="spacer" />
            <button className="link-btn" onClick={onPricing}>
              Upgrade to Pro →
            </button>
          </div>
        )}

        <div className="section-title">
          <h2 style={{ margin: 0 }}>Decks</h2>
        </div>

        <div className="deck-grid">
          {decks.map((d) => {
            const due = d.cards.filter((c) => isDue(c)).length;
            const masteredN = d.cards.filter(isMastered).length;
            const pct = d.cards.length
              ? Math.round((masteredN / d.cards.length) * 100)
              : 0;
            return (
              <div className="card card-hover deck-card" key={d.id}>
                <div className="row between">
                  <h3 onClick={() => onOpenDeck(d.id)} style={{ cursor: "pointer" }}>
                    {d.title}
                  </h3>
                  <span className={`due-badge ${due === 0 ? "zero" : ""}`}>
                    {due} due
                  </span>
                </div>
                <div className="deck-meta">
                  <span>{d.cards.length} cards</span>
                  <span>{masteredN} mastered</span>
                </div>
                <div className="progress">
                  <span style={{ width: `${pct}%` }} />
                </div>
                <div className="spacer" />
                <div className="row">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onStudy(d.id)}
                    disabled={due === 0}
                  >
                    {due > 0 ? `Study ${due}` : "Done ✓"}
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onOpenDeck(d.id)}
                  >
                    Manage
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
