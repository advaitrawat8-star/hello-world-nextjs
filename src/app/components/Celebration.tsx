"use client";

import { useEffect, useMemo } from "react";

type Props = {
  title: string;
  subtitle: string;
  onClose: () => void;
};

const COLORS = ["#a78bfa", "#f472b6", "#fb923c", "#34d399", "#60a5fa"];

export default function Celebration({ title, subtitle, onClose }: Props) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.8 + Math.random() * 1.6,
        color: COLORS[i % COLORS.length],
        rotate: Math.random() * 360,
        size: 6 + Math.random() * 8,
      })),
    [],
  );

  useEffect(() => {
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="celebrate" onClick={onClose} role="presentation">
      <div className="confetti">
        {pieces.map((p) => (
          <span
            key={p.id}
            style={{
              left: `${p.left}%`,
              background: p.color,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              transform: `rotate(${p.rotate}deg)`,
            }}
          />
        ))}
      </div>
      <div className="celebrate-card pop">
        <div className="celebrate-emoji">🔥</div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <button className="btn btn-primary" onClick={onClose}>
          Keep going
        </button>
      </div>
    </div>
  );
}
