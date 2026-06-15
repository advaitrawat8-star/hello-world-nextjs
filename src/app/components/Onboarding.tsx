"use client";

import { useMemo, useState } from "react";
import { DailyAction, Goal } from "../lib/types";
import { addDays, dateKey } from "../lib/metrics";

type Props = {
  onCreate: (goal: Goal) => void;
  onCancel: () => void;
};

const CATEGORIES = [
  { key: "health", label: "Health & Fitness", icon: "💪" },
  { key: "learning", label: "Learning a Skill", icon: "📚" },
  { key: "work", label: "Career & Work", icon: "🚀" },
  { key: "creative", label: "Creative Project", icon: "🎨" },
  { key: "money", label: "Money & Habits", icon: "🌱" },
  { key: "other", label: "Something Else", icon: "🎯" },
];

const uid = () => Math.random().toString(36).slice(2, 10);

export default function Onboarding({ onCreate, onCancel }: Props) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("health");
  const [why, setWhy] = useState("");
  const [deadline, setDeadline] = useState(dateKey(addDays(new Date(), 30)));
  const [actions, setActions] = useState<DailyAction[]>([
    { id: uid(), text: "" },
  ]);
  const [stake, setStake] = useState("");
  const [signature, setSignature] = useState("");

  const cleanActions = useMemo(
    () => actions.map((a) => ({ ...a, text: a.text.trim() })).filter((a) => a.text),
    [actions],
  );

  const canNext = [
    title.trim().length >= 3,
    why.trim().length >= 5,
    cleanActions.length >= 1 && !!deadline,
    stake.trim().length >= 3 && signature.trim().length >= 2,
  ][step];

  const TOTAL = 4;

  const goBack = () => {
    if (step === 0) {
      onCancel();
    } else {
      setDir(-1);
      setStep((s) => s - 1);
    }
  };

  const next = () => {
    if (step < TOTAL - 1) {
      setDir(1);
      setStep((s) => s + 1);
    } else {
      onCreate({
        id: uid(),
        title: title.trim(),
        category,
        why: why.trim(),
        deadline: new Date(deadline).toISOString(),
        stake: stake.trim(),
        dailyActions: cleanActions,
        createdAt: new Date().toISOString(),
        signature: signature.trim(),
      });
    }
  };

  const setAction = (id: string, text: string) =>
    setActions((arr) => arr.map((a) => (a.id === id ? { ...a, text } : a)));
  const addAction = () => setActions((arr) => [...arr, { id: uid(), text: "" }]);
  const removeAction = (id: string) =>
    setActions((arr) => (arr.length > 1 ? arr.filter((a) => a.id !== id) : arr));

  return (
    <div className="onboard">
      <div className="onboard-head">
        <button className="link-btn" onClick={goBack}>
          {step === 0 ? "← Back" : "← Previous"}
        </button>
        <div className="steps">
          {Array.from({ length: TOTAL }).map((_, i) => (
            <span key={i} className={`dot${i <= step ? " on" : ""}`} />
          ))}
        </div>
      </div>

      <div
        key={step}
        className={`onboard-step ${dir === 1 ? "step-next" : "step-prev"}`}
      >
        {step === 0 && (
          <>
            <p className="eyebrow">The Goal</p>
            <h2>What are you committing to?</h2>
            <p className="muted">Be specific. &quot;Get fit&quot; fails. &quot;Run 5km without stopping&quot; gets done.</p>
            <input
              className="field"
              autoFocus
              placeholder="e.g. Run 5km without stopping"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="cat-grid">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  className={`cat${category === c.key ? " cat-on" : ""}`}
                  onClick={() => setCategory(c.key)}
                  type="button"
                >
                  <span className="cat-icon">{c.icon}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <p className="eyebrow">The Why</p>
            <h2>Why does this matter to you?</h2>
            <p className="muted">
              On the days you want to quit, this is what we&apos;ll show you. Make it real.
            </p>
            <textarea
              className="field area"
              autoFocus
              placeholder="Because I'm tired of feeling out of breath playing with my kids, and I want to prove to myself I can finish what I start."
              value={why}
              onChange={(e) => setWhy(e.target.value)}
            />
          </>
        )}

        {step === 2 && (
          <>
            <p className="eyebrow">The Plan</p>
            <h2>Break it into daily actions.</h2>
            <p className="muted">
              Goals are won one day at a time. What will you actually do, most days?
            </p>
            <div className="field-row">
              <label className="field-label">Target date</label>
              <input
                type="date"
                className="field"
                value={deadline}
                min={dateKey(addDays(new Date(), 1))}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
            <div className="actions-edit">
              {actions.map((a, i) => (
                <div className="action-edit-row" key={a.id}>
                  <span className="action-num">{i + 1}</span>
                  <input
                    className="field"
                    placeholder="e.g. Run/walk for 20 minutes"
                    value={a.text}
                    onChange={(e) => setAction(a.id, e.target.value)}
                  />
                  {actions.length > 1 && (
                    <button
                      className="icon-btn"
                      onClick={() => removeAction(a.id)}
                      aria-label="Remove"
                      type="button"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button className="link-btn add" onClick={addAction} type="button">
                + Add another action
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="eyebrow">The Contract</p>
            <h2>Put something on the line.</h2>
            <p className="muted">
              Accountability is what separates a wish from a goal. What do you lose if you quit?
            </p>
            <input
              className="field"
              placeholder="e.g. I donate $100 to a cause I hate / I tell my best friend I gave up"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
            />
            <div className="contract">
              <p>
                I commit to <strong>{title.trim() || "my goal"}</strong>. I will show up daily.
                I understand that if I quit, <strong>{stake.trim() || "my stake"}</strong>.
              </p>
              <input
                className="field signature"
                placeholder="Sign here (your name)"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
              />
            </div>
          </>
        )}
      </div>

      <button className="btn btn-primary btn-block" disabled={!canNext} onClick={next}>
        {step === TOTAL - 1 ? "Sign & start monitoring" : "Continue"}
      </button>
    </div>
  );
}
