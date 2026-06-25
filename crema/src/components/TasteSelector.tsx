import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { colors, font, radius } from '../theme';
import { select } from './haptics';
import { TASTE_OPTIONS, TasteBalance } from '../lib/coach';

const TONE: Record<TasteBalance, string> = {
  sour: colors.sour,
  slightlySour: '#8FD0C0',
  balanced: colors.balanced,
  slightlyBitter: '#E0A05C',
  bitter: colors.bitter,
};

interface Props {
  value?: TasteBalance;
  onChange: (v: TasteBalance) => void;
}

export function TasteSelector({ value, onChange }: Props) {
  return (
    <View>
      <View style={styles.track}>
        {TASTE_OPTIONS.map((o) => {
          const active = value === o.key;
          return (
            <Pressable
              key={o.key}
              onPress={() => {
                select();
                onChange(o.key);
              }}
              style={styles.cell}
            >
              <View style={[styles.dot, { backgroundColor: active ? TONE[o.key] : colors.surface3 }]} />
              <Text style={[styles.label, active && { color: colors.text, fontWeight: font.bold }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {value ? (
        <Animated.View entering={FadeIn} layout={LinearTransition} style={styles.hintRow}>
          <Text style={styles.hint}>
            {value === 'balanced'
              ? '→ Right in the pocket.'
              : value === 'sour' || value === 'slightlySour'
                ? '→ Under-extracted: lean finer / hotter.'
                : '→ Over-extracted: lean coarser / cooler.'}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
    gap: 4,
  },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm, gap: 7 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  label: { fontSize: 11.5, color: colors.textDim, fontWeight: font.medium },
  hintRow: { marginTop: 10 },
  hint: { fontSize: 13, color: colors.textDim, fontStyle: 'italic' },
});
