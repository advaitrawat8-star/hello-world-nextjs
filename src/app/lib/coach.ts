import { Goal } from "./types";
import { Stats } from "./metrics";

export type CoachMessage = {
  tone: "fire" | "warm" | "push" | "calm";
  headline: string;
  body: string;
};

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Morning";
  if (h < 18) return "Afternoon";
  return "Evening";
}

const firstName = (sig: string) => sig.trim().split(/\s+/)[0] || "friend";

/**
 * A coach that actually reads the situation. It pushes when you slack,
 * celebrates when you win, and never lets a vague day slide.
 */
export function coachMessage(goal: Goal, stats: Stats): CoachMessage {
  const name = firstName(goal.signature);
  const greet = timeGreeting();

  if (stats.overdue && stats.consistency < 0.6) {
    return {
      tone: "push",
      headline: `The deadline passed, ${name}.`,
      body: `You said "${goal.title}" mattered. The date is gone but the goal isn't. Set a new line in the sand by finishing today — or admit it wasn't the goal you thought it was.`,
    };
  }

  if (stats.doneToday) {
    if (stats.streak >= 7) {
      return {
        tone: "fire",
        headline: `${stats.streak} days straight. That's identity, not luck.`,
        body: `You're not "trying" anymore, ${name} — you're someone who does this. Protect the streak tomorrow.`,
      };
    }
    return {
      tone: "warm",
      headline: `Done. That's ${greet.toLowerCase()} you, keeping your word.`,
      body: `Today is locked in. Streak: ${stats.streak} ${
        stats.streak === 1 ? "day" : "days"
      }. Show up tomorrow and it grows.`,
    };
  }

  // Not done today, from here down.
  if (stats.streak >= 3) {
    return {
      tone: "push",
      headline: `${greet}, ${name}. You've got a ${stats.streak}-day streak on the line.`,
      body: `Don't break the chain over one lazy evening. Do the one thing. Lock the day. Then rest.`,
    };
  }

  if (stats.consistency < 0.4 && stats.daysActive >= 4) {
    return {
      tone: "fire",
      headline: `Real talk, ${name}: you're slipping.`,
      body: `You've honored your word ${Math.round(
        stats.consistency * 100,
      )}% of the days so far. Remember what's at stake: "${goal.stake}". Today is how you turn it around — not Monday, today.`,
    };
  }

  if (stats.daysLeft >= 0) {
    return {
      tone: "calm",
      headline: `${greet}, ${name}. ${stats.daysLeft} ${
        stats.daysLeft === 1 ? "day" : "days"
      } left.`,
      body: `Your goal doesn't care about motivation. Do today's action now, while you're thinking about it.`,
    };
  }

  return {
    tone: "calm",
    headline: `${greet}, ${name}. One action stands between you and today.`,
    body: `Open Focus Mode and just start. Two minutes in, you won't want to stop.`,
  };
}

/** A short jab shown when the user tries to close a day without doing the work. */
export function nudge(goal: Goal): string {
  const lines = [
    `Future you is begging present you to do this.`,
    `"${goal.title}" won't happen by accident. Start now.`,
    `Remember the stake: ${goal.stake}.`,
    `You don't have to feel like it. You just have to start.`,
    `Discipline is choosing what you want most over what you want now.`,
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
