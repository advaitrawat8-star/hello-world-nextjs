export function uid(prefix = ''): string {
  return prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.round(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function daysSince(iso?: string): number | null {
  if (!iso) return null;
  const then = new Date(iso).getTime();
  if (isNaN(then)) return null;
  return Math.floor((Date.now() - then) / 86400000);
}

/** Espresso "rest" guidance: beans are typically best 5–21 days off roast. */
export function restStatus(iso?: string): { label: string; tone: 'rest' | 'peak' | 'fading' | 'unknown' } {
  const d = daysSince(iso);
  if (d == null) return { label: 'No roast date', tone: 'unknown' };
  if (d < 0) return { label: 'Future date?', tone: 'unknown' };
  if (d < 5) return { label: `Resting · day ${d}`, tone: 'rest' };
  if (d <= 21) return { label: `Peak · day ${d}`, tone: 'peak' };
  return { label: `Day ${d} · past peak`, tone: 'fading' };
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
