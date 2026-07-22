import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Screen } from '../../src/components/Screen';
import { Card } from '../../src/components/Card';
import { BarChart, Bar } from '../../src/components/BarChart';
import { ProBadge } from '../../src/components/bits';
import { colors, font, radius, spacing } from '../../src/theme';
import { useStore } from '../../src/lib/store';
import { tap } from '../../src/components/haptics';

function scoreColor(s: number) {
  if (s >= 85) return colors.success;
  if (s >= 60) return colors.crema;
  if (s >= 35) return colors.warn;
  return colors.danger;
}

export default function Stats() {
  const { state } = useStore();
  const shots = state.shots;
  const isPro = state.settings.isPro;

  const stats = useMemo(() => {
    if (shots.length === 0) return null;
    const scores = shots.map((s) => s.score ?? 0);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const best = Math.max(...scores);
    const ordered = [...shots].sort((a, b) => a.createdAt - b.createdAt);
    const recent = ordered.slice(-7);
    // improvement = avg of last 3 vs first 3
    const firstN = scores.slice(-scores.length).slice(0, 3);
    const lastN = scores.slice(0, 3); // shots[0] is newest
    const trend = Math.round((lastN.reduce((a, b) => a + b, 0) / lastN.length) - (firstN.reduce((a, b) => a + b, 0) / firstN.length));
    const tasteCounts: Record<string, number> = {};
    shots.forEach((s) => s.taste && (tasteCounts[s.taste] = (tasteCounts[s.taste] || 0) + 1));
    return { avg, best, count: shots.length, recent, trend, tasteCounts };
  }, [shots]);

  const scoreBars: Bar[] = useMemo(() => {
    if (!stats) return [];
    return stats.recent.map((s) => ({
      label: new Date(s.createdAt).toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2),
      value: (s.score ?? 0) / 100,
      color: scoreColor(s.score ?? 0),
      caption: `${s.score ?? 0}`,
    }));
  }, [stats]);

  const tasteBars: Bar[] = useMemo(() => {
    if (!stats) return [];
    const order = [
      { k: 'sour', l: 'Sour', c: colors.sour },
      { k: 'slightlySour', l: 'Bright', c: '#8FD0C0' },
      { k: 'balanced', l: 'Bal', c: colors.balanced },
      { k: 'slightlyBitter', l: 'Bold', c: '#E0A05C' },
      { k: 'bitter', l: 'Bitter', c: colors.bitter },
    ];
    const max = Math.max(1, ...order.map((o) => stats.tasteCounts[o.k] || 0));
    return order.map((o) => ({ label: o.l, value: (stats.tasteCounts[o.k] || 0) / max, color: o.c, caption: `${stats.tasteCounts[o.k] || 0}` }));
  }, [stats]);

  return (
    <Screen>
      <Animated.View entering={FadeIn} style={{ marginBottom: spacing.lg }}>
        <Text style={styles.kicker}>PROGRESS</Text>
        <Text style={styles.title}>Your stats</Text>
      </Animated.View>

      {!stats ? (
        <Card style={{ alignItems: 'center', paddingVertical: 36, marginTop: spacing.lg }}>
          <Ionicons name="stats-chart-outline" size={30} color={colors.textFaint} />
          <Text style={styles.emptyTitle}>No data yet</Text>
          <Text style={styles.emptySub}>Log a few shots to see your dialing-in progress.</Text>
        </Card>
      ) : (
        <>
          <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.kpiRow}>
            <Kpi value={`${stats.avg}`} label="Avg score" tone={scoreColor(stats.avg)} />
            <Kpi value={`${stats.best}`} label="Personal best" tone={scoreColor(stats.best)} />
            <Kpi value={`${stats.count}`} label="Shots" tone={colors.text} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).springify().damping(16)}>
            <Card style={{ marginTop: spacing.lg }}>
              <View style={styles.cardHead}>
                <Text style={styles.cardTitle}>Recent scores</Text>
                <View style={[styles.trendPill, { backgroundColor: stats.trend >= 0 ? 'rgba(116,199,154,0.14)' : 'rgba(226,120,92,0.14)' }]}>
                  <Ionicons name={stats.trend >= 0 ? 'trending-up' : 'trending-down'} size={13} color={stats.trend >= 0 ? colors.success : colors.danger} />
                  <Text style={[styles.trendTxt, { color: stats.trend >= 0 ? colors.success : colors.danger }]}>
                    {stats.trend >= 0 ? '+' : ''}{stats.trend} pts
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: spacing.lg }}>
                <BarChart bars={scoreBars} />
              </View>
            </Card>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(140).springify().damping(16)}>
            <Card style={{ marginTop: spacing.lg }} padded>
              {!isPro ? <BlurLockOverlay /> : null}
              <Text style={styles.cardTitle}>Taste balance</Text>
              <Text style={styles.cardSub}>Where your palate tends to land — chase the centre.</Text>
              <View style={{ marginTop: spacing.lg, opacity: isPro ? 1 : 0.25 }}>
                <BarChart bars={tasteBars} height={90} />
              </View>
            </Card>
          </Animated.View>

          {!isPro ? (
            <Pressable onPress={() => { tap(); router.push('/paywall'); }}>
              <Card style={{ marginTop: spacing.lg }} glow>
                <View style={styles.proRow}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.proTitle}>Unlock full analytics</Text>
                      <ProBadge />
                    </View>
                    <Text style={styles.proSub}>Taste trends, extraction maps, per-bean breakdowns and export.</Text>
                  </View>
                  <Ionicons name="arrow-forward-circle" size={28} color={colors.crema} />
                </View>
              </Card>
            </Pressable>
          ) : null}
        </>
      )}
    </Screen>
  );
}

function Kpi({ value, label, tone }: { value: string; label: string; tone: string }) {
  return (
    <Card style={{ flex: 1 }} padded={false}>
      <View style={styles.kpi}>
        <Text style={[styles.kpiValue, { color: tone }]}>{value}</Text>
        <Text style={styles.kpiLabel}>{label}</Text>
      </View>
    </Card>
  );
}

function BlurLockOverlay() {
  return (
    <View style={styles.lockOverlay} pointerEvents="none">
      <View style={styles.lockChip}>
        <Ionicons name="lock-closed" size={13} color={colors.crema} />
        <Text style={styles.lockChipTxt}>PRO</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: { color: colors.textFaint, fontSize: 12, fontWeight: font.bold, letterSpacing: 1 },
  title: { color: colors.text, fontSize: 28, fontWeight: font.black, letterSpacing: -0.6, marginTop: 3 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpi: { alignItems: 'center', paddingVertical: 18 },
  kpiValue: { fontSize: 30, fontWeight: font.black, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  kpiLabel: { color: colors.textFaint, fontSize: 11.5, fontWeight: font.medium, marginTop: 3 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: font.bold },
  cardSub: { color: colors.textDim, fontSize: 13, marginTop: 4 },
  trendPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  trendTxt: { fontSize: 12.5, fontWeight: font.bold },
  lockOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', zIndex: 5 },
  lockChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(231,180,119,0.16)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(231,180,119,0.3)' },
  lockChipTxt: { color: colors.crema, fontSize: 12, fontWeight: font.black, letterSpacing: 1 },
  proRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  proTitle: { color: colors.text, fontSize: 16, fontWeight: font.black },
  proSub: { color: colors.textDim, fontSize: 13, lineHeight: 18, marginTop: 4 },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: font.bold, marginTop: spacing.md },
  emptySub: { color: colors.textDim, fontSize: 13.5, textAlign: 'center', marginTop: 5, lineHeight: 19, paddingHorizontal: 20 },
});
