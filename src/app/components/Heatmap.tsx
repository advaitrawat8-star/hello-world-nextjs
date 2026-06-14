"use client";

import { AppState } from "../lib/types";
import { recentDays, todayKey } from "../lib/metrics";

export default function Heatmap({ state }: { state: AppState }) {
  const days = recentDays(35);
  const today = todayKey();

  return (
    <div className="heatmap">
      {days.map((d, i) => {
        const log = state.logs[d];
        const level = log?.completed
          ? "hit"
          : log
            ? "partial"
            : "empty";
        const isToday = d === today;
        return (
          <span
            key={d}
            className={`cell ${level}${isToday ? " today" : ""}`}
            style={{ animationDelay: `${i * 12}ms` }}
            title={`${d}${log?.completed ? " — done" : ""}`}
          />
        );
      })}
    </div>
  );
}
