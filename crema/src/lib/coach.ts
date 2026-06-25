/**
 * The Dial-In Coach engine.
 *
 * Given a logged shot (dose in, yield out, extraction time) plus the taster's
 * verdict, it returns a prioritised, plain-English set of adjustments for the
 * NEXT shot. This is the brain of Crema and is intentionally kept as a pure,
 * dependency-free module so it can run identically on the device (offline) and
 * on the backend.
 */

export type TasteBalance = 'sour' | 'slightlySour' | 'balanced' | 'slightlyBitter' | 'bitter';
export type FlowFeel = 'gusher' | 'fast' | 'good' | 'slow' | 'choked';

export interface ShotInput {
  doseIn: number; // grams of ground coffee
  yieldOut: number; // grams in the cup
  timeSec: number; // seconds from first drip target -> stop
  targetRatio: number; // e.g. 2 means 1:2
  targetTime?: [number, number]; // acceptable window, default [25, 32]
  taste?: TasteBalance;
}

export type AdjustDirection = 'finer' | 'coarser' | 'hold' | 'less-dose' | 'more-dose' | 'hotter' | 'cooler' | 'shorter' | 'longer';

export interface Adjustment {
  key: string;
  direction: AdjustDirection;
  title: string;
  detail: string;
  magnitude: 'micro' | 'small' | 'medium' | 'large';
  weight: number; // for sorting; higher = more important
}

export interface CoachResult {
  ratio: number; // actual brew ratio (yield / dose)
  ratioLabel: string; // "1:2.1"
  flow: FlowFeel;
  verdict: string; // one-line summary
  score: number; // 0-100 how close this shot is to dialed-in
  adjustments: Adjustment[];
  primary?: Adjustment; // the single most important move
}

export function ratioLabel(dose: number, yieldOut: number): string {
  if (!dose) return '1:0';
  const r = yieldOut / dose;
  return `1:${r.toFixed(1)}`;
}

export function classifyFlow(timeSec: number, window: [number, number]): FlowFeel {
  const [lo, hi] = window;
  if (timeSec < lo - 8) return 'gusher';
  if (timeSec < lo) return 'fast';
  if (timeSec > hi + 8) return 'choked';
  if (timeSec > hi) return 'slow';
  return 'good';
}

const tasteScore: Record<TasteBalance, number> = {
  sour: -2,
  slightlySour: -1,
  balanced: 0,
  slightlyBitter: 1,
  bitter: 2,
};

export function coach(input: ShotInput): CoachResult {
  const window = input.targetTime ?? [25, 32];
  const ratio = input.doseIn ? input.yieldOut / input.doseIn : 0;
  const flow = classifyFlow(input.timeSec, window);
  const taste = input.taste ? tasteScore[input.taste] : 0;
  const adjustments: Adjustment[] = [];

  // --- Flow / time based grind moves -------------------------------------
  if (flow === 'gusher' || flow === 'fast') {
    const mag = flow === 'gusher' ? 'large' : 'small';
    adjustments.push({
      key: 'grind-finer-flow',
      direction: 'finer',
      title: 'Grind finer',
      detail:
        flow === 'gusher'
          ? `Shot ran very fast (${input.timeSec}s). Step the grinder noticeably finer to build resistance.`
          : `A touch quick (${input.timeSec}s). Nudge the grinder one or two clicks finer.`,
      magnitude: mag,
      weight: flow === 'gusher' ? 95 : 70,
    });
  } else if (flow === 'choked' || flow === 'slow') {
    const mag = flow === 'choked' ? 'large' : 'small';
    adjustments.push({
      key: 'grind-coarser-flow',
      direction: 'coarser',
      title: 'Grind coarser',
      detail:
        flow === 'choked'
          ? `Shot choked the machine (${input.timeSec}s). Open the grinder up a good step.`
          : `Slightly slow (${input.timeSec}s). Back the grinder off a click or two.`,
      magnitude: mag,
      weight: flow === 'choked' ? 95 : 68,
    });
  }

  // --- Taste based moves --------------------------------------------------
  // Only lean on taste when flow is already in/near the window, otherwise flow
  // dominates (you can't trust taste from a gusher).
  const flowOk = flow === 'good' || flow === 'slow' || flow === 'fast';
  if (taste <= -1 && flowOk) {
    adjustments.push({
      key: 'sour-fix',
      direction: 'finer',
      title: taste <= -2 ? 'Grind finer for sourness' : 'Ease the sourness',
      detail:
        'Sour/sharp means under-extracted. Go a little finer to slow flow and pull more sweetness — or raise temp ~1°C.',
      magnitude: taste <= -2 ? 'medium' : 'small',
      weight: 82,
    });
    adjustments.push({
      key: 'sour-temp',
      direction: 'hotter',
      title: 'Bump temperature +1°C',
      detail: 'A slightly hotter brew extracts more, taming the sour edge.',
      magnitude: 'micro',
      weight: 40,
    });
  } else if (taste >= 1 && flowOk) {
    adjustments.push({
      key: 'bitter-fix',
      direction: 'coarser',
      title: taste >= 2 ? 'Grind coarser for bitterness' : 'Ease the bitterness',
      detail:
        'Bitter/harsh means over-extracted. Go a little coarser to speed flow — or drop temp ~1°C and shorten the shot.',
      magnitude: taste >= 2 ? 'medium' : 'small',
      weight: 82,
    });
    adjustments.push({
      key: 'bitter-temp',
      direction: 'cooler',
      title: 'Drop temperature −1°C',
      detail: 'A cooler brew pulls back the bitter, drying notes.',
      magnitude: 'micro',
      weight: 40,
    });
  }

  // --- Ratio (yield) moves ------------------------------------------------
  const target = input.targetRatio;
  const ratioDelta = ratio - target;
  if (Math.abs(ratioDelta) >= 0.25) {
    if (ratioDelta > 0) {
      adjustments.push({
        key: 'ratio-shorter',
        direction: 'shorter',
        title: 'Pull a shorter shot',
        detail: `You hit 1:${ratio.toFixed(1)} vs your 1:${target.toFixed(1)} target. Stop ~${Math.round(
          Math.abs(ratioDelta) * input.doseIn,
        )}g earlier in the cup.`,
        magnitude: Math.abs(ratioDelta) > 0.6 ? 'medium' : 'small',
        weight: 55,
      });
    } else {
      adjustments.push({
        key: 'ratio-longer',
        direction: 'longer',
        title: 'Let it run longer',
        detail: `You hit 1:${ratio.toFixed(1)} vs your 1:${target.toFixed(1)} target. Aim for ~${(
          target * input.doseIn
        ).toFixed(1)}g out.`,
        magnitude: Math.abs(ratioDelta) > 0.6 ? 'medium' : 'small',
        weight: 52,
      });
    }
  }

  // --- Score: how dialed-in is this shot? --------------------------------
  let score = 100;
  // time penalty
  const [lo, hi] = window;
  const mid = (lo + hi) / 2;
  score -= Math.min(40, Math.abs(input.timeSec - mid) * 3);
  // ratio penalty
  score -= Math.min(30, Math.abs(ratioDelta) * 30);
  // taste penalty
  score -= Math.abs(taste) * 12;
  score = Math.max(0, Math.round(score));

  adjustments.sort((a, b) => b.weight - a.weight);

  let verdict: string;
  if (score >= 88) verdict = 'Dialed in. This is a keeper — log it as a recipe.';
  else if (score >= 70) verdict = 'Close. One small tweak and you’re there.';
  else if (score >= 45) verdict = 'Getting warmer. Make the top change and pull again.';
  else verdict = 'Off target — start with the grind and re-pull.';

  if (adjustments.length === 0) {
    adjustments.push({
      key: 'hold',
      direction: 'hold',
      title: 'Don’t change a thing',
      detail: 'Flow, ratio and taste all landed. Repeat this exact recipe.',
      magnitude: 'micro',
      weight: 100,
    });
  }

  return {
    ratio,
    ratioLabel: `1:${ratio.toFixed(1)}`,
    flow,
    verdict,
    score,
    adjustments,
    primary: adjustments[0],
  };
}

export const FLOW_LABEL: Record<FlowFeel, string> = {
  gusher: 'Gusher',
  fast: 'Fast',
  good: 'On point',
  slow: 'Slow',
  choked: 'Choked',
};

export const TASTE_OPTIONS: { key: TasteBalance; label: string }[] = [
  { key: 'sour', label: 'Sour' },
  { key: 'slightlySour', label: 'Bright' },
  { key: 'balanced', label: 'Balanced' },
  { key: 'slightlyBitter', label: 'Bold' },
  { key: 'bitter', label: 'Bitter' },
];
