"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* ------------------------------------------------------------------ *
 * EchoVitals — tap to "analyze" a voice sample, watch a risk read-out *
 * ------------------------------------------------------------------ */
export function EchoVitals() {
  const [phase, setPhase] = useState<"idle" | "listening" | "done">("idle");
  const bars = useMemo(() => Array.from({ length: 28 }, (_, i) => i), []);

  function run() {
    if (phase === "listening") return;
    setPhase("listening");
    window.setTimeout(() => setPhase("done"), 2200);
  }

  return (
    <div className="w-stack">
      <div className={`w-wave ${phase === "listening" ? "is-live" : ""}`}>
        {bars.map((b) => (
          <span
            key={b}
            style={{ ["--i" as string]: b, animationDelay: `${b * 60}ms` }}
          />
        ))}
      </div>

      {phase !== "done" ? (
        <button className="w-cta" onClick={run} disabled={phase === "listening"}>
          {phase === "listening" ? "Listening…" : "Analyze a call"}
        </button>
      ) : (
        <div className="w-reveal w-readout">
          <div className="w-readout-row">
            <span>Pace</span>
            <em className="is-warn">−12% vs. baseline</em>
          </div>
          <div className="w-readout-row">
            <span>Pause length</span>
            <em className="is-warn">+0.4s</em>
          </div>
          <div className="w-readout-row">
            <span>Pitch range</span>
            <em>steady</em>
          </div>
          <p className="w-note">
            Subtle drift detected. Worth a friendly check-in — not a diagnosis.
          </p>
          <button className="w-link" onClick={() => setPhase("idle")}>
            ↺ Run again
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * DoseGuard — toggle meds, watch interactions light up               *
 * ------------------------------------------------------------------ */
const MEDS = [
  { id: "warfarin", label: "Warfarin" },
  { id: "aspirin", label: "Aspirin" },
  { id: "ibuprofen", label: "Ibuprofen" },
  { id: "lisinopril", label: "Lisinopril" },
  { id: "metformin", label: "Metformin" },
];

// pairs that clash
const CLASHES: Record<string, string> = {
  "aspirin+warfarin": "Bleeding risk — combined blood thinners",
  "ibuprofen+warfarin": "Bleeding risk — NSAID + blood thinner",
  "aspirin+ibuprofen": "Stomach bleed risk — two NSAIDs",
  "ibuprofen+lisinopril": "Kidney strain + raised blood pressure",
};

export function DoseGuard() {
  const [active, setActive] = useState<string[]>([]);

  function toggle(id: string) {
    setActive((a) =>
      a.includes(id) ? a.filter((x) => x !== id) : [...a, id]
    );
  }

  const warnings = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const key = [active[i], active[j]].sort().join("+");
        if (CLASHES[key]) out.push(CLASHES[key]);
      }
    }
    return out;
  }, [active]);

  return (
    <div className="w-stack">
      <p className="w-hint">Tap the bottles in the cabinet:</p>
      <div className="w-chips">
        {MEDS.map((m) => (
          <button
            key={m.id}
            className={`w-chip ${active.includes(m.id) ? "is-on" : ""}`}
            onClick={() => toggle(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="w-status" aria-live="polite">
        {active.length < 2 ? (
          <span className="w-status-ok">Add two or more to check interactions.</span>
        ) : warnings.length === 0 ? (
          <span className="w-status-ok">✓ No interactions found in this combo.</span>
        ) : (
          <div className="w-reveal">
            {warnings.map((w, i) => (
              <div className="w-warn-row" key={i}>
                <span className="w-warn-dot" /> {w}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * MendIt — "scan" a broken item, get a repair-vs-replace verdict      *
 * ------------------------------------------------------------------ */
export function MendIt() {
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(false);

  function scan() {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setScanned(true);
    }, 1600);
  }

  return (
    <div className="w-stack">
      <div className={`w-scanbox ${scanning ? "is-scanning" : ""}`}>
        <span className="w-scan-emoji">🌀</span>
        <span className="w-scan-label">Blender · won&apos;t spin</span>
        {scanning && <span className="w-scanline" />}
      </div>

      {!scanned ? (
        <button className="w-cta" onClick={scan} disabled={scanning}>
          {scanning ? "Diagnosing…" : "Scan the fault"}
        </button>
      ) : (
        <div className="w-reveal w-verdict">
          <div className="w-verdict-head">
            <strong>Worn drive coupling</strong>
            <span className="w-badge is-good">Repairable</span>
          </div>
          <div className="w-meter">
            <div className="w-meter-row">
              <span>Fix it</span>
              <div className="w-bar">
                <i style={{ width: "22%" }} />
              </div>
              <em>$4</em>
            </div>
            <div className="w-meter-row">
              <span>Replace</span>
              <div className="w-bar">
                <i className="is-bad" style={{ width: "100%" }} />
              </div>
              <em>$45</em>
            </div>
          </div>
          <p className="w-note">Part found · 9-minute fix · 3 steps.</p>
          <button className="w-link" onClick={() => setScanned(false)}>
            ↺ Scan another
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * CrowdSense — drag density up, watch the risk gauge react            *
 * ------------------------------------------------------------------ */
export function CrowdSense() {
  const [density, setDensity] = useState(2.0);

  const level =
    density < 3 ? "safe" : density < 4.5 ? "watch" : "danger";
  const labels: Record<string, string> = {
    safe: "Comfortable flow",
    watch: "Crowding — open a relief gate",
    danger: "Crush risk — act now",
  };
  const pct = Math.min(100, (density / 6) * 100);

  return (
    <div className="w-stack">
      <div className={`w-gauge is-${level}`}>
        <span className="w-gauge-num">{density.toFixed(1)}</span>
        <span className="w-gauge-unit">people / m²</span>
      </div>
      <input
        className="w-slider"
        type="range"
        min={1}
        max={6}
        step={0.1}
        value={density}
        onChange={(e) => setDensity(parseFloat(e.target.value))}
        aria-label="Crowd density"
      />
      <div className={`w-flag is-${level}`}>
        <span className="w-flag-dot" />
        {labels[level]}
      </div>
      <div className="w-track">
        <i style={{ width: `${pct}%` }} className={`is-${level}`} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * HeirLoom — ask the captured expert, watch the answer type out       *
 * ------------------------------------------------------------------ */
const QA = [
  {
    q: "Why does Line 2 jam on Mondays?",
    a: "It sat all weekend — the resin stiffens. Run it empty for 5 minutes before the first batch and it never jams.",
  },
  {
    q: "Which supplier do you trust?",
    a: "Use Halvorsen for the brass fittings. They cost more, but they've never sent a bad batch in 22 years.",
  },
  {
    q: "What's the trick with the old press?",
    a: "Tap the left guard twice before you start. The sensor sticks; the tap reseats it. Everyone forgets and calls it broken.",
  },
];

export function HeirLoom() {
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (picked === null) return;
    const full = QA[picked].a;
    setTyped("");
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setTyped(full.slice(0, i));
      if (i >= full.length) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [picked]);

  return (
    <div className="w-stack">
      <div className="w-chat">
        <div className="w-bubble is-expert">
          <span className="w-avatar">🧠</span>
          {picked === null ? (
            <span className="w-typed">Ask me anything about the shop floor.</span>
          ) : (
            <span className="w-typed">
              {typed}
              <i className="w-caret" />
            </span>
          )}
        </div>
      </div>
      <div className="w-qpick">
        {QA.map((item, i) => (
          <button
            key={i}
            className={`w-qbtn ${picked === i ? "is-on" : ""}`}
            onClick={() => setPicked(i)}
          >
            {item.q}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * TongueKeeper — flip cards to learn words from a fading language     *
 * ------------------------------------------------------------------ */
const WORDS = [
  { word: "Mamihlapinatapai", mean: "A shared look between two people who both want something to begin, but neither will start.", lang: "Yaghan" },
  { word: "Iktsuarpok", mean: "The restless anticipation of stepping out to check if someone is coming.", lang: "Inuit" },
  { word: "Goya", mean: "When a story is so vivid it feels true, even though you know it isn't.", lang: "Urdu" },
  { word: "Mångata", mean: "The shimmering, road-like trail the moon makes on water.", lang: "Swedish" },
];

export function TongueKeeper() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const w = WORDS[idx];

  function next() {
    setFlipped(false);
    window.setTimeout(() => setIdx((i) => (i + 1) % WORDS.length), 180);
  }

  return (
    <div className="w-stack">
      <button
        className={`w-flipcard ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
        aria-label="Flip word card"
      >
        <span className="w-flip-inner">
          <span className="w-flip-face w-flip-front">
            <span className="w-flip-word">{w.word}</span>
            <span className="w-flip-lang">{w.lang} · tap to reveal</span>
          </span>
          <span className="w-flip-face w-flip-back">
            <span className="w-flip-mean">{w.mean}</span>
          </span>
        </span>
      </button>
      <button className="w-link" onClick={next}>
        Next word →
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export const WIDGETS = {
  echovitals: EchoVitals,
  doseguard: DoseGuard,
  mendit: MendIt,
  crowdsense: CrowdSense,
  heirloom: HeirLoom,
  tonguekeeper: TongueKeeper,
} as const;
