"use client";

import { useEffect, useRef, useState } from "react";
import { Goal } from "../lib/types";

type Props = {
  goal: Goal;
  /** action ids already checked off today */
  doneActions: string[];
  onToggleAction: (id: string) => void;
  onComplete: () => void;
  onClose: () => void;
};

const PRESETS = [
  { label: "Quick", mins: 5 },
  { label: "Focus", mins: 15 },
  { label: "Deep", mins: 25 },
];

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function FocusMode({
  goal,
  doneActions,
  onToggleAction,
  onComplete,
  onClose,
}: Props) {
  const [mins, setMins] = useState(15);
  const [remaining, setRemaining] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const choose = (m: number) => {
    setMins(m);
    setRemaining(m * 60);
    setRunning(false);
    setFinished(false);
  };

  const total = mins * 60;
  const progress = 1 - remaining / total;

  return (
    <div className="overlay">
      <div className="focus slide-up">
        <button className="overlay-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <p className="eyebrow">Focus Mode</p>
        <h2 className="focus-title">Do the one thing.</h2>
        <p className="focus-goal">{goal.title}</p>

        <div className="timer-wrap">
          <div
            className="timer-ring"
            style={{ ["--p" as string]: progress }}
          >
            <div className="timer-inner">
              <span className="timer-num">{fmt(remaining)}</span>
              <span className="timer-state">
                {finished ? "Time's up" : running ? "in the work" : "ready"}
              </span>
            </div>
          </div>
        </div>

        {!running && !finished && (
          <div className="presets">
            {PRESETS.map((p) => (
              <button
                key={p.mins}
                className={`chip${mins === p.mins ? " chip-on" : ""}`}
                onClick={() => choose(p.mins)}
              >
                {p.label} · {p.mins}m
              </button>
            ))}
          </div>
        )}

        {goal.dailyActions.length > 0 && (
          <ul className="focus-actions">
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
        )}

        <div className="focus-controls">
          {!finished && !running && (
            <button className="btn btn-primary" onClick={() => setRunning(true)}>
              Start the clock
            </button>
          )}
          {running && (
            <button className="btn btn-ghost" onClick={() => setRunning(false)}>
              Pause
            </button>
          )}
          <button
            className="btn btn-success"
            onClick={() => {
              onComplete();
              onClose();
            }}
          >
            I did the work — lock today
          </button>
        </div>
      </div>
    </div>
  );
}
