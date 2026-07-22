import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { colors, font, gradients, radius, spacing } from '../src/theme';
import { Button } from '../src/components/Button';
import { useStore } from '../src/lib/store';
import { success, tap, select } from '../src/components/haptics';

type Plan = 'monthly' | 'yearly' | 'lifetime';

const PLANS: { key: Plan; price: string; per: string; sub: string; badge?: string }[] = [
  { key: 'monthly', price: '$4.99', per: '/ month', sub: 'Billed monthly · cancel anytime' },
  { key: 'yearly', price: '$29.99', per: '/ year', sub: 'Just $2.50/mo · billed yearly', badge: 'SAVE 50%' },
  { key: 'lifetime', price: '$79.99', per: 'once', sub: 'Pay once, yours forever', badge: 'BEST VALUE' },
];

const FEATURES = [
  { icon: 'infinite', title: 'Unlimited shots & beans', sub: 'No caps on your journal or shelf' },
  { icon: 'sparkles', title: 'Full Dial-In Coach', sub: 'Every adjustment, temp & ratio guidance' },
  { icon: 'bookmark', title: 'Recipe vault', sub: 'Save dialed-in shots and recall them in a tap' },
  { icon: 'stats-chart', title: 'Advanced analytics', sub: 'Taste trends, extraction maps, per-bean stats' },
  { icon: 'cloud-upload', title: 'Cloud sync & export', sub: 'Back up and move between devices' },
];

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { state, updateSettings } = useStore();
  const [plan, setPlan] = useState<Plan>('yearly');

  if (state.settings.isPro) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 40 }]}>
        <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
        <Animated.View entering={FadeIn} style={{ alignItems: 'center', paddingHorizontal: 30 }}>
          <View style={styles.proCheck}>
            <Ionicons name="checkmark" size={40} color="#26190C" />
          </View>
          <Text style={styles.proActive}>You’re on Crema Pro</Text>
          <Text style={styles.proActiveSub}>Thanks for supporting the craft. Every feature is unlocked.</Text>
          <View style={{ height: 24 }} />
          <Button label="Done" onPress={() => router.back()} style={{ width: 220 }} />
        </Animated.View>
      </View>
    );
  }

  const purchase = () => {
    success();
    updateSettings({ isPro: true, proPlan: plan });
    setTimeout(() => router.back(), 350);
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(231,180,119,0.16)', 'transparent']} style={styles.topGlow} />
      <Pressable onPress={() => router.back()} hitSlop={10} style={[styles.close, { top: insets.top + 6 }]}>
        <Ionicons name="close" size={22} color={colors.textDim} />
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 50, paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 30 }}>
        <Animated.View entering={FadeIn} style={{ alignItems: 'center' }}>
          <LinearGradient colors={gradients.crema} style={styles.logo}>
            <Ionicons name="cafe" size={30} color="#26190C" />
          </LinearGradient>
          <Text style={styles.title}>Crema Pro</Text>
          <Text style={styles.subtitle}>Pull café-quality espresso at home — and actually know why it’s good.</Text>
        </Animated.View>

        <View style={{ marginTop: spacing.xl, gap: 12 }}>
          {FEATURES.map((f, i) => (
            <Animated.View key={f.title} entering={FadeInDown.delay(i * 60).springify().damping(16)} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon as any} size={18} color={colors.crema} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureSub}>{f.sub}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <View style={{ marginTop: spacing.xl, gap: 10 }}>
          {PLANS.map((p) => {
            const active = plan === p.key;
            return (
              <Pressable key={p.key} onPress={() => { select(); setPlan(p.key); }}>
                <View style={[styles.plan, active && styles.planActive]}>
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active ? <View style={styles.radioDot} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.planPrice}>{p.price}</Text>
                      <Text style={styles.planPer}>{p.per}</Text>
                      {p.badge ? (
                        <LinearGradient colors={gradients.crema} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.badge}>
                          <Text style={styles.badgeTxt}>{p.badge}</Text>
                        </LinearGradient>
                      ) : null}
                    </View>
                    <Text style={styles.planSub}>{p.sub}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: spacing.xl }}>
          <Button
            label={plan === 'lifetime' ? 'Unlock lifetime access' : 'Start Pro'}
            icon={<Ionicons name="lock-open" size={18} color="#26190C" />}
            onPress={purchase}
          />
          <Text style={styles.legal}>
            {plan === 'lifetime' ? 'One-time payment.' : 'Auto-renews until cancelled.'} Restore purchases anytime. This demo unlocks instantly.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 320 },
  close: { position: 'absolute', right: spacing.lg, zIndex: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  logo: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: 30, fontWeight: font.black, letterSpacing: -0.8, marginTop: spacing.md },
  subtitle: { color: colors.textDim, fontSize: 14.5, textAlign: 'center', marginTop: 8, lineHeight: 21, paddingHorizontal: 20 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  featureIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: 'rgba(231,180,119,0.1)', alignItems: 'center', justifyContent: 'center' },
  featureTitle: { color: colors.text, fontSize: 15.5, fontWeight: font.bold },
  featureSub: { color: colors.textDim, fontSize: 13, marginTop: 1 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.lg, backgroundColor: colors.surface2, borderWidth: 1.5, borderColor: colors.border },
  planActive: { borderColor: colors.crema, backgroundColor: 'rgba(231,180,119,0.07)' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.textFaint, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: colors.crema },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.crema },
  planPrice: { color: colors.text, fontSize: 20, fontWeight: font.black },
  planPer: { color: colors.textDim, fontSize: 13, fontWeight: font.medium },
  planSub: { color: colors.textDim, fontSize: 12.5, marginTop: 3 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, marginLeft: 'auto' },
  badgeTxt: { color: '#26190C', fontSize: 10, fontWeight: font.black, letterSpacing: 0.5 },
  legal: { color: colors.textFaint, fontSize: 11.5, textAlign: 'center', marginTop: 14, lineHeight: 16, paddingHorizontal: 10 },
  proCheck: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.crema, alignItems: 'center', justifyContent: 'center' },
  proActive: { color: colors.text, fontSize: 24, fontWeight: font.black, marginTop: spacing.lg },
  proActiveSub: { color: colors.textDim, fontSize: 14.5, textAlign: 'center', marginTop: 8, lineHeight: 21 },
});
