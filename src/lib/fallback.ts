// Deterministic offline flashcard generator.
// Used when ANTHROPIC_API_KEY is not configured so the app is fully functional
// without any credentials. It produces sensible cards from pasted notes, and a
// best-effort topic scaffold otherwise.

import type { GeneratedCard } from "./types";

function cleanLine(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

// Try to extract "term: definition" or "Q / A" style pairs from notes.
function pairsFromNotes(text: string): GeneratedCard[] {
  const out: GeneratedCard[] = [];
  const lines = text.split(/\n+/).map(cleanLine).filter(Boolean);

  for (const line of lines) {
    // "term - definition" / "term: definition" / "term — definition"
    const m = line.match(/^(.{2,80}?)\s*[:\-–—]\s*(.{2,})$/);
    if (m) {
      out.push({ front: m[1].trim(), back: m[2].trim() });
      continue;
    }
  }

  // If we didn't find delimiter pairs, turn sentences into cloze-ish cards.
  if (out.length === 0) {
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map(cleanLine)
      .filter((s) => s.split(" ").length >= 4);
    for (const s of sentences.slice(0, 20)) {
      const words = s.split(" ");
      // Pick a salient word (longest) to blank out.
      const idx = words.reduce(
        (best, w, i) => (w.replace(/\W/g, "").length > words[best].replace(/\W/g, "").length ? i : best),
        0
      );
      const answer = words[idx].replace(/\W/g, "");
      if (answer.length < 4) continue;
      const blanked = words.map((w, i) => (i === idx ? "_____" : w)).join(" ");
      out.push({ front: `Fill in the blank: ${blanked}`, back: answer });
    }
  }

  return out;
}

function scaffoldFromTopic(topic: string, count: number): GeneratedCard[] {
  const t = cleanLine(topic) || "this topic";
  const templates: GeneratedCard[] = [
    { front: `What is the core definition of ${t}?`, back: `Write the key definition of ${t} in your own words.` },
    { front: `Why does ${t} matter? Give one real-world use.`, back: `Note a concrete application or consequence of ${t}.` },
    { front: `Name the most important sub-concept within ${t}.`, back: `Recall the central building block of ${t}.` },
    { front: `What is a common misconception about ${t}?`, back: `Clarify what people often get wrong about ${t}.` },
    { front: `Give an example that illustrates ${t}.`, back: `Recall a worked example of ${t}.` },
    { front: `How would you explain ${t} to a beginner?`, back: `Summarise ${t} in one simple sentence.` },
    { front: `What problem does ${t} solve?`, back: `State the motivation behind ${t}.` },
    { front: `List two key terms related to ${t}.`, back: `Recall vocabulary associated with ${t}.` },
  ];
  return templates.slice(0, Math.max(1, Math.min(count, templates.length)));
}

export function generateFallback(
  input: string,
  mode: "topic" | "notes",
  count: number
): GeneratedCard[] {
  if (mode === "notes") {
    const cards = pairsFromNotes(input);
    if (cards.length) return cards.slice(0, count);
    // fall through to topic scaffold using first words as topic
  }
  return scaffoldFromTopic(input.slice(0, 60), count);
}
