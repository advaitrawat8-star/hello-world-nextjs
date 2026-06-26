"use client";

import { useState } from "react";
import type { Deck } from "@/lib/types";
import { isDue, isMastered } from "@/lib/srs";
import { encodeDeck } from "@/lib/storage";
import type { MemoraStore } from "@/lib/useMemora";

interface Props {
  deck: Deck;
  store: MemoraStore;
  onStudy: () => void;
  onBack: () => void;
  toast: (msg: string) => void;
}

export default function DeckDetail({ deck, store, onStudy, onBack, toast }: Props) {
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editFront, setEditFront] = useState("");
  const [editBack, setEditBack] = useState("");
  const [showShare, setShowShare] = useState(false);

  const due = deck.cards.filter((c) => isDue(c)).length;
  const mastered = deck.cards.filter(isMastered).length;

  function addCard() {
    if (!front.trim() || !back.trim()) {
      toast("Both question and answer are required.");
      return;
    }
    store.addCard(deck.id, front, back);
    setFront("");
    setBack("");
    toast("Card added.");
  }

  function startEdit(id: string, f: string, b: string) {
    setEditing(id);
    setEditFront(f);
    setEditBack(b);
  }

  function saveEdit(id: string) {
    store.updateCard(deck.id, id, editFront, editBack);
    setEditing(null);
  }

  const shareCode = encodeDeck(deck);

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(shareCode);
      toast("Share code copied to clipboard!");
    } catch {
      toast("Copy failed — select and copy manually.");
    }
  }

  return (
    <div className="page">
      <div className="container">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>
          ← All decks
        </button>

        <div className="row between wrap" style={{ marginTop: 14, gap: 16 }}>
          <div>
            <h1 style={{ marginBottom: 6 }}>{deck.title}</h1>
            {deck.description && <p className="dim" style={{ margin: 0 }}>{deck.description}</p>}
          </div>
          <div className="row wrap">
            <button className="btn btn-ghost" onClick={() => setShowShare(true)}>
              🔗 Share
            </button>
            <button className="btn btn-primary" onClick={onStudy} disabled={due === 0}>
              {due > 0 ? `Study ${due} due` : "Nothing due"}
            </button>
          </div>
        </div>

        <div className="stat-row" style={{ marginTop: 22 }}>
          <div className="stat">
            <div className="v">{deck.cards.length}</div>
            <div className="l">Cards</div>
          </div>
          <div className="stat">
            <div className="v brand">{due}</div>
            <div className="l">Due now</div>
          </div>
          <div className="stat">
            <div className="v green">{mastered}</div>
            <div className="l">Mastered</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 22 }}>
          <h3>➕ Add a card</h3>
          <div className="row wrap" style={{ gap: 12, alignItems: "flex-start" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label>Question / front</label>
              <textarea
                style={{ minHeight: 70 }}
                value={front}
                onChange={(e) => setFront(e.target.value)}
                placeholder="What is…?"
              />
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label>Answer / back</label>
              <textarea
                style={{ minHeight: 70 }}
                value={back}
                onChange={(e) => setBack(e.target.value)}
                placeholder="The answer"
              />
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={addCard}>
            Add card
          </button>
        </div>

        <div className="section-title">
          <h2 style={{ margin: 0 }}>Cards</h2>
        </div>

        {deck.cards.length === 0 ? (
          <div className="empty">No cards yet. Add one above to get started.</div>
        ) : (
          <div className="cardlist">
            {deck.cards.map((c) => (
              <div className="card-row" key={c.id}>
                {editing === c.id ? (
                  <>
                    <textarea
                      style={{ minHeight: 60 }}
                      value={editFront}
                      onChange={(e) => setEditFront(e.target.value)}
                    />
                    <textarea
                      style={{ minHeight: 60 }}
                      value={editBack}
                      onChange={(e) => setEditBack(e.target.value)}
                    />
                    <div className="stack" style={{ gap: 6 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => saveEdit(c.id)}>
                        Save
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="q">
                      {c.front}
                      <div style={{ marginTop: 6 }}>
                        {isMastered(c) ? (
                          <span className="chip mastered">Mastered</span>
                        ) : isDue(c) ? (
                          <span className="chip due">Due</span>
                        ) : (
                          <span className="chip">Next: {c.dueDate}</span>
                        )}
                      </div>
                    </div>
                    <div className="a">{c.back}</div>
                    <div className="stack" style={{ gap: 6 }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => startEdit(c.id, c.front, c.back)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => store.deleteCard(deck.id, c.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: 28 }}>
          <button
            className="btn btn-danger"
            onClick={() => {
              if (confirm(`Delete the deck “${deck.title}”? This cannot be undone.`)) {
                store.deleteDeck(deck.id);
                onBack();
              }
            }}
          >
            Delete deck
          </button>
        </div>
      </div>

      {showShare && (
        <div className="modal-overlay" onClick={() => setShowShare(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>🔗 Share this deck</h2>
            <p className="dim">
              Copy this code and send it to a friend. They can import it from the
              dashboard to get all {deck.cards.length} cards instantly.
            </p>
            <div className="code-box">{shareCode}</div>
            <div className="row" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={copyShare}>
                Copy code
              </button>
              <button className="btn btn-ghost" onClick={() => setShowShare(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
