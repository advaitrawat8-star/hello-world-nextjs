"use client";

import { useCallback, useMemo, useState } from "react";
import { useAppState } from "./lib/storage";
import { computeStats, currentStreak, todayKey } from "./lib/metrics";
import { coachMessage } from "./lib/coach";
import { Goal, DayLog } from "./lib/types";
import Onboarding from "./components/Onboarding";
import Dashboard from "./components/Dashboard";
import FocusMode from "./components/FocusMode";
import Celebration from "./components/Celebration";

export default function Home() {
  const { state, setState, ready, reset } = useAppState();
  const [onboarding, setOnboarding] = useState(false);
  const [focus, setFocus] = useState(false);
  const [celebrate, setCelebrate] = useState<null | { title: string; subtitle: string }>(
    null,
  );

  const stats = useMemo(() => computeStats(state), [state]);

  /** Ensure today's log exists, then apply a mutation to it. */
  const mutateToday = useCallback(
    (fn: (log: DayLog) => DayLog) => {
      setState((s) => {
        const key = todayKey();
        const existing: DayLog =
          s.logs[key] ?? { date: key, completed: false, doneActions: [] };
        const updated = fn(existing);
        const logs = { ...s.logs, [key]: updated };
        const bestStreak = Math.max(s.bestStreak, currentStreak({ ...s, logs }));
        return { ...s, logs, bestStreak };
      });
    },
    [setState],
  );

  const toggleAction = useCallback(
    (id: string) =>
      mutateToday((log) => {
        const has = log.doneActions.includes(id);
        return {
          ...log,
          doneActions: has
            ? log.doneActions.filter((a) => a !== id)
            : [...log.doneActions, id],
        };
      }),
    [mutateToday],
  );

  const completeToday = useCallback(() => {
    const already = state.logs[todayKey()]?.completed;
    mutateToday((log) => ({
      ...log,
      completed: true,
      doneActions:
        state.goal && log.doneActions.length === 0
          ? state.goal.dailyActions.map((a) => a.id)
          : log.doneActions,
    }));
    if (!already) {
      const streak = currentStreak(state) + 1;
      setCelebrate({
        title: streak > 1 ? `${streak} days in a row!` : "Day one. Done.",
        subtitle:
          streak >= 7
            ? "You're building something unstoppable. Same time tomorrow."
            : "You kept your word today. That's how it's done.",
      });
    }
  }, [mutateToday, state]);

  const undoToday = useCallback(
    () => mutateToday((log) => ({ ...log, completed: false })),
    [mutateToday],
  );

  const setMood = useCallback(
    (m: number) => mutateToday((log) => ({ ...log, mood: m })),
    [mutateToday],
  );

  const createGoal = useCallback(
    (goal: Goal) => {
      setState((s) => ({ ...s, goal, logs: {}, bestStreak: 0 }));
      setOnboarding(false);
    },
    [setState],
  );

  const abandon = useCallback(() => {
    reset();
    setOnboarding(false);
  }, [reset]);

  if (!ready) {
    return (
      <main className="shell center">
        <div className="boot">
          <span className="boot-dot" />
          <span className="boot-dot" />
          <span className="boot-dot" />
        </div>
      </main>
    );
  }

  if (onboarding) {
    return (
      <main className="shell">
        <Onboarding onCreate={createGoal} onCancel={() => setOnboarding(false)} />
      </main>
    );
  }

  if (!state.goal || !stats) {
    return (
      <main className="shell">
        <Landing onStart={() => setOnboarding(true)} />
      </main>
    );
  }

  const coach = coachMessage(state.goal, stats);
  const today = state.logs[todayKey()];

  return (
    <main className="shell">
      <Dashboard
        goal={state.goal}
        state={state}
        stats={stats}
        coach={coach}
        onToggleAction={toggleAction}
        onCompleteToday={completeToday}
        onUndoToday={undoToday}
        onOpenFocus={() => setFocus(true)}
        onSetMood={setMood}
        onReset={abandon}
      />
      {focus && (
        <FocusMode
          goal={state.goal}
          doneActions={today?.doneActions ?? []}
          onToggleAction={toggleAction}
          onComplete={completeToday}
          onClose={() => setFocus(false)}
        />
      )}
      {celebrate && (
        <Celebration
          title={celebrate.title}
          subtitle={celebrate.subtitle}
          onClose={() => setCelebrate(null)}
        />
      )}
    </main>
  );
}

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="landing">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="landing-inner fade-in-up">
        <p className="eyebrow glow">Accountability, not another to-do list</p>
        <h1 className="hero">
          You don&apos;t need <span className="strike">more motivation.</span>
          <br />
          You need to be <span className="grad">held to it.</span>
        </h1>
        <p className="hero-sub">
          Relentless monitors your goal every single day, breaks it into actions you
          can&apos;t dodge, and pushes you the way a real coach would — until you actually
          finish.
        </p>

        <button className="btn btn-primary btn-lg pulse-btn" onClick={onStart}>
          Make me accomplish my goal →
        </button>

        <div className="proof">
          <Feature icon="📡" title="Full monitoring" text="Daily check-ins, streaks & honest on-track verdicts." />
          <Feature icon="🎯" title="Forced action" text="Focus Mode makes you do the work, not just plan it." />
          <Feature icon="🤝" title="Real stakes" text="A signed contract with something on the line." />
        </div>
      </div>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="feature">
      <span className="feature-icon">{icon}</span>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
    </div>
  );
}
