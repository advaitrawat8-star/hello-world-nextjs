"use client";

import { useCountUp } from "../lib/useCountUp";

type Props = {
  /** 0..1 */
  value: number;
  size?: number;
  stroke?: number;
  /** Override the centre text. If omitted, the percentage counts up. */
  label?: string;
  sublabel?: string;
};

export default function ProgressRing({
  value,
  size = 168,
  stroke = 14,
  label,
  sublabel,
}: Props) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, value));
  const offset = circ * (1 - clamped);
  // Count the number up over the same window the ring takes to draw, so the
  // digit and the arc finish together — they read as one intentional motion.
  const shown = useCountUp(Math.round(clamped * 100), 1100);

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ring-svg">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="50%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="ring-progress"
        />
      </svg>
      <div className="ring-center">
        <span className="ring-value">{label ?? `${Math.round(shown)}%`}</span>
        {sublabel && <span className="ring-sub">{sublabel}</span>}
      </div>
    </div>
  );
}
