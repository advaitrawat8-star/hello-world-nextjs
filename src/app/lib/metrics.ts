import { AppState, Goal } from "./types";

/** Local YYYY-MM-DD key for a given date (defaults to now). */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey();
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Whole calendar days from a -> b (b - a). Can be negative. */
export function daysBetween(a: Date, b: Date): number {
  const ms = startOfDay(b).getTime() - startOfDay(a).getTime();
  return Math.round(ms / 86_400_000);
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export type Stats = {
  /** consecutive completed days ending today (or yesterday if today is still open) */
  streak: number;
  bestStreak: number;
  /** days since the contract was signed (min 1) */
  daysActive: number;
  /** completed days / days active, 0..1 */
  consistency: number;
  completedDays: number;
  daysLeft: number;
  totalSpan: number;
  /** 0..1 share of the journey elapsed by date */
  timeProgress: number;
  /** 0..1 our headline progress measure (blend of time + consistency) */
  progress: number;
  doneToday: boolean;
  onTrack: boolean;
  overdue: boolean;
};

export function computeStats(state: AppState): Stats | null {
  const goal = state.goal;
  if (!goal) return null;

  const now = new Date();
  const created = new Date(goal.createdAt);
  const deadline = new Date(goal.deadline);

  const daysActive = Math.max(1, daysBetween(created, now) + 1);
  const totalSpan = Math.max(1, daysBetween(created, deadline) + 1);
  const daysLeft = daysBetween(now, deadline);

  const completedDays = Object.values(state.logs).filter((l) => l.completed)
    .length;
  const consistency = Math.min(1, completedDays / daysActive);

  const streak = currentStreak(state);
  const bestStreak = Math.max(state.bestStreak, streak);

  const timeProgress = Math.min(1, daysBetween(created, now) / totalSpan);
  // Headline progress rewards consistency but is anchored by elapsed time so
  // it stays honest — you can't be "100% done" on day one.
  const progress = Math.min(
    1,
    Math.max(timeProgress * 0.35 + consistency * 0.65, 0),
  );

  const doneToday = !!state.logs[todayKey()]?.completed;
  // On track if your consistency keeps pace with how much time has passed.
  const onTrack = consistency >= Math.max(0.55, timeProgress - 0.1);
  const overdue = daysLeft < 0;

  return {
    streak,
    bestStreak,
    daysActive,
    consistency,
    completedDays,
    daysLeft,
    totalSpan,
    timeProgress,
    progress,
    doneToday,
    onTrack,
    overdue,
  };
}

/** Count back from today over consecutive completed days. */
export function currentStreak(state: AppState): number {
  let streak = 0;
  const cursor = new Date();
  // If today isn't logged yet, the streak can still stand on yesterday.
  if (!state.logs[dateKey(cursor)]?.completed) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (state.logs[dateKey(cursor)]?.completed) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Last `count` days as keys, oldest first, for the heatmap. */
export function recentDays(count: number): string[] {
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    out.push(dateKey(addDays(new Date(), -i)));
  }
  return out;
}

export function prettyDeadline(goal: Goal): string {
  return new Date(goal.deadline).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
