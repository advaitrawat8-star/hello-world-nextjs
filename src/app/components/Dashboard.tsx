"use client";

import { useState } from "react";
import { AppState, Goal } from "../lib/types";
import { Stats, prettyDeadline, todayKey } from "../lib/metrics";
import { CoachMessage } from "../lib/coach";
import { useCountUp } from "../lib/useCountUp";
import ProgressRing from "./ProgressRing";
import Heatmap from "./Heatmap";

/** A single stat whose number eases up to its value when it appears. */
function Stat({
  value,
  suffix = "",
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const shown = Math.round(useCountUp(value));
  return (
    <div className="stat">
      <span className="stat-num">
        {shown}
        {suffix}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

type Props = {
  goal: Goal;
  state: AppState;
  stats: Stats;
  coach: CoachMessage;
  onToggleAction: (id: string) => void;
  onCompleteToday: () => void;
  onUndoToday: () => void;
  onOpenFocus: () => void;
  onSetMood: (m: number) => void;
  onReset: () => void;
};

const MOODS = ["😩", "😕", "😐", "🙂", "🤩"];

export default function Dashboard({
  goal,
  state,
  stats,
  coach,
  onToggleAction,
  onCompleteToday,
  onUndoToday,
  onOpenFocus,
  onSetMood,
  onReset,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const today = state.logs[todayKey()];
  const doneActions = today?.doneActions ?? [];

  return (
    <div className="dash">
      <header className="dash-top reveal" style={{ ["--i" as string]: 0 }}>
        <div>
          <p className="eyebrow">Your commitment</p>
          <h1 className="dash-goal">{goal.title}</h1>
          <p className="muted small">
            Deadline {prettyDeadline(goal)} ·{" "}
            {stats.overdue ? "past due" : `${stats.daysLeft} days left`}
          </p>
        </div>
        <div className="menu">
          <button
            className="icon-btn round"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
          >
            ⋯
          </button>
          {menuOpen && (
            <div className="menu-pop fade-in-up">
              {!confirmReset ? (
                <button className="menu-item danger" onClick={() => setConfirmReset(true)}>
                  Abandon this goal
                </button>
              ) : (
                <>
                  <p className="menu-warn">Quitters never win. Sure?</p>
                  <button className="menu-item danger" onClick={onReset}>
                    Yes, abandon it
                  </button>
                  <button className="menu-item" onClick={() => setConfirmReset(false)}>
                    No, keep going
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      <section
        className={`coach coach-${coach.tone} reveal`}
        style={{ ["--i" as string]: 1 }}
      >
        <div className="coach-avatar">
          <span className="coach-pulse" />
          🧭
        </div>
        <div>
          <h3>{coach.headline}</h3>
          <p>{coach.body}</p>
        </div>
      </section>

      <section className="status-card reveal" style={{ ["--i" as string]: 2 }}>
        <ProgressRing value={stats.progress} sublabel="on your way" />
        <div className="status-meta">
          <div className={`verdict ${stats.onTrack ? "good" : "bad"}`}>
            {stats.onTrack ? "● On track" : "● Falling behind"}
          </div>
          <div className="stat-grid">
            <Stat value={stats.streak} suffix="🔥" label="day streak" />
            <Stat
              value={Math.round(stats.consistency * 100)}
              suffix="%"
              label="consistency"
            />
            <Stat value={stats.completedDays} label="days won" />
            <Stat value={stats.bestStreak} label="best streak" />
          </div>
        </div>
      </section>

      <section className="today-card reveal" style={{ ["--i" as string]: 3 }}>
        <div className="today-head">
          <h3>Today&apos;s actions</h3>
          {stats.doneToday && <span className="badge-done">Locked in ✓</span>}
        </div>
        <ul className="check-list">
          {goal.dailyActions.map((a) => {
            const done = doneActions.includes(a.id);
            return (
              <li key={a.id}>
                <button
                  className={`check-row${done ? " checked" : ""}`}
                  onClick={() => onToggleAction(a.id)}
                >
                  <span className="check-box">{done ? "✓" : ""}</span>
                  <span>{a.text}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="today-actions">
          <button className="btn btn-primary" onClick={onOpenFocus}>
            ⚡ Focus Mode
          </button>
          {stats.doneToday ? (
            <button className="btn btn-ghost" onClick={onUndoToday}>
              Undo today
            </button>
          ) : (
            <button className="btn btn-success" onClick={onCompleteToday}>
              Lock in today
            </button>
          )}
        </div>

        {stats.doneToday && (
          <div className="mood">
            <span className="muted small">How did it feel?</span>
            <div className="mood-row">
              {MOODS.map((m, i) => (
                <button
                  key={i}
                  className={`mood-btn${today?.mood === i + 1 ? " mood-on" : ""}`}
                  onClick={() => onSetMood(i + 1)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="panel reveal" style={{ ["--i" as string]: 4 }}>
        <h3>Last 5 weeks</h3>
        <Heatmap state={state} />
        <div className="legend">
          <span className="cell empty" /> missed
          <span className="cell hit" /> done
        </div>
      </section>

      <section className="why-card reveal" style={{ ["--i" as string]: 5 }}>
        <p className="eyebrow">Remember why</p>
        <p className="why-text">&ldquo;{goal.why}&rdquo;</p>
        <p className="stake-line">
          <strong>On the line:</strong> {goal.stake}
        </p>
        <p className="signed">— signed, {goal.signature}</p>
      </section>
    </div>
  );
}
