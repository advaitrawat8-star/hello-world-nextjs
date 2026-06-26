// POST /api/generate
// Body: { input: string, mode: "topic" | "notes", count?: number }
// Returns: { cards: {front,back}[], source: "ai" | "fallback" }
//
// Uses the Anthropic Messages API when ANTHROPIC_API_KEY is set, otherwise a
// deterministic offline generator so the app works with zero credentials.

import { NextResponse } from "next/server";
import { generateFallback } from "@/lib/fallback";
import type { GeneratedCard } from "@/lib/types";

export const runtime = "edge";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
// Default to a current, capable Claude model; overridable via env.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

interface Body {
  input?: string;
  mode?: "topic" | "notes";
  count?: number;
}

function clampCount(n: unknown): number {
  const v = typeof n === "number" ? n : 10;
  return Math.max(3, Math.min(20, Math.round(v)));
}

async function generateWithAI(
  apiKey: string,
  input: string,
  mode: "topic" | "notes",
  count: number
): Promise<GeneratedCard[]> {
  const instruction =
    mode === "notes"
      ? `Create exactly ${count} study flashcards from the following notes. Cover the most important, testable facts. Keep fronts as clear questions and backs as concise answers.`
      : `Create exactly ${count} study flashcards that teach the topic below from fundamentals to key details. Fronts are clear questions; backs are concise, accurate answers.`;

  const prompt = `${instruction}

Respond with ONLY a JSON array, no prose, in this exact shape:
[{"front":"question","back":"answer"}]

Content:
"""
${input.slice(0, 6000)}
"""`;

  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    throw new Error(`Anthropic API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text =
    data.content?.map((b) => b.text || "").join("").trim() || "";

  // Extract the JSON array even if the model wrapped it.
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1) throw new Error("No JSON array in response");
  const parsed = JSON.parse(text.slice(start, end + 1)) as GeneratedCard[];

  return parsed
    .filter((c) => c && typeof c.front === "string" && typeof c.back === "string")
    .map((c) => ({ front: c.front.trim(), back: c.back.trim() }))
    .filter((c) => c.front && c.back)
    .slice(0, count);
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const input = (body.input || "").trim();
  const mode = body.mode === "notes" ? "notes" : "topic";
  const count = clampCount(body.count);

  if (!input) {
    return NextResponse.json(
      { error: "Please provide a topic or some notes." },
      { status: 400 }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (apiKey) {
    try {
      const cards = await generateWithAI(apiKey, input, mode, count);
      if (cards.length) {
        return NextResponse.json({ cards, source: "ai" });
      }
    } catch (err) {
      // Fall through to offline generator on any AI error.
      console.error("AI generation failed, using fallback:", err);
    }
  }

  const cards = generateFallback(input, mode, count);
  return NextResponse.json({ cards, source: "fallback" });
}
