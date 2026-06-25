'use strict';
/**
 * Server-side Dial-In Coach — a 1:1 mirror of the on-device engine
 * (crema/src/lib/coach.ts). Kept dependency-free and pure so the API and the
 * app always agree on what the "next move" should be.
 */

function classifyFlow(timeSec, window) {
  const [lo, hi] = window;
  if (timeSec < lo - 8) return 'gusher';
  if (timeSec < lo) return 'fast';
  if (timeSec > hi + 8) return 'choked';
  if (timeSec > hi) return 'slow';
  return 'good';
}

const tasteScore = {
  sour: -2,
  slightlySour: -1,
  balanced: 0,
  slightlyBitter: 1,
  bitter: 2,
};

function coach(input) {
  const window = input.targetTime || [25, 32];
  const doseIn = Number(input.doseIn) || 0;
  const yieldOut = Number(input.yieldOut) || 0;
  const timeSec = Number(input.timeSec) || 0;
  const targetRatio = Number(input.targetRatio) || 2;

  const ratio = doseIn ? yieldOut / doseIn : 0;
  const flow = classifyFlow(timeSec, window);
  const taste = input.taste ? tasteScore[input.taste] || 0 : 0;
  const adjustments = [];

  if (flow === 'gusher' || flow === 'fast') {
    adjustments.push({
      key: 'grind-finer-flow',
      direction: 'finer',
      title: 'Grind finer',
      detail:
        flow === 'gusher'
          ? `Shot ran very fast (${timeSec}s). Step the grinder noticeably finer to build resistance.`
          : `A touch quick (${timeSec}s). Nudge the grinder one or two clicks finer.`,
      magnitude: flow === 'gusher' ? 'large' : 'small',
      weight: flow === 'gusher' ? 95 : 70,
    });
  } else if (flow === 'choked' || flow === 'slow') {
    adjustments.push({
      key: 'grind-coarser-flow',
      direction: 'coarser',
      title: 'Grind coarser',
      detail:
        flow === 'choked'
          ? `Shot choked the machine (${timeSec}s). Open the grinder up a good step.`
          : `Slightly slow (${timeSec}s). Back the grinder off a click or two.`,
      magnitude: flow === 'choked' ? 'large' : 'small',
      weight: flow === 'choked' ? 95 : 68,
    });
  }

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
    adjustments.push({ key: 'sour-temp', direction: 'hotter', title: 'Bump temperature +1°C', detail: 'A slightly hotter brew extracts more, taming the sour edge.', magnitude: 'micro', weight: 40 });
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
    adjustments.push({ key: 'bitter-temp', direction: 'cooler', title: 'Drop temperature −1°C', detail: 'A cooler brew pulls back the bitter, drying notes.', magnitude: 'micro', weight: 40 });
  }

  const ratioDelta = ratio - targetRatio;
  if (Math.abs(ratioDelta) >= 0.25) {
    if (ratioDelta > 0) {
      adjustments.push({
        key: 'ratio-shorter',
        direction: 'shorter',
        title: 'Pull a shorter shot',
        detail: `You hit 1:${ratio.toFixed(1)} vs your 1:${targetRatio.toFixed(1)} target. Stop ~${Math.round(Math.abs(ratioDelta) * doseIn)}g earlier in the cup.`,
        magnitude: Math.abs(ratioDelta) > 0.6 ? 'medium' : 'small',
        weight: 55,
      });
    } else {
      adjustments.push({
        key: 'ratio-longer',
        direction: 'longer',
        title: 'Let it run longer',
        detail: `You hit 1:${ratio.toFixed(1)} vs your 1:${targetRatio.toFixed(1)} target. Aim for ~${(targetRatio * doseIn).toFixed(1)}g out.`,
        magnitude: Math.abs(ratioDelta) > 0.6 ? 'medium' : 'small',
        weight: 52,
      });
    }
  }

  let score = 100;
  const [lo, hi] = window;
  const mid = (lo + hi) / 2;
  score -= Math.min(40, Math.abs(timeSec - mid) * 3);
  score -= Math.min(30, Math.abs(ratioDelta) * 30);
  score -= Math.abs(taste) * 12;
  score = Math.max(0, Math.round(score));

  adjustments.sort((a, b) => b.weight - a.weight);

  let verdict;
  if (score >= 88) verdict = 'Dialed in. This is a keeper — log it as a recipe.';
  else if (score >= 70) verdict = 'Close. One small tweak and you’re there.';
  else if (score >= 45) verdict = 'Getting warmer. Make the top change and pull again.';
  else verdict = 'Off target — start with the grind and re-pull.';

  if (adjustments.length === 0) {
    adjustments.push({ key: 'hold', direction: 'hold', title: 'Don’t change a thing', detail: 'Flow, ratio and taste all landed. Repeat this exact recipe.', magnitude: 'micro', weight: 100 });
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

module.exports = { coach, classifyFlow };
