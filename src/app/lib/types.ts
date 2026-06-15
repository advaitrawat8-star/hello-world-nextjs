export type DailyAction = {
  id: string;
  text: string;
};

export type DayLog = {
  /** Local date key, format YYYY-MM-DD */
  date: string;
  /** The day's commitment was honored (the must-do was done) */
  completed: boolean;
  /** ids of the daily actions checked off that day */
  doneActions: string[];
  note?: string;
  /** 1 (rough) – 5 (great) */
  mood?: number;
};

export type Goal = {
  id: string;
  title: string;
  why: string;
  category: string;
  /** ISO date string for the deadline */
  deadline: string;
  /** What the user puts on the line if they quit */
  stake: string;
  dailyActions: DailyAction[];
  /** ISO timestamp of when the contract was signed */
  createdAt: string;
  /** The name the user signed the contract with */
  signature: string;
};

export type AppState = {
  goal: Goal | null;
  /** keyed by date (YYYY-MM-DD) */
  logs: Record<string, DayLog>;
  /** longest streak ever achieved on this goal */
  bestStreak: number;
};

export const EMPTY_STATE: AppState = {
  goal: null,
  logs: {},
  bestStreak: 0,
};
