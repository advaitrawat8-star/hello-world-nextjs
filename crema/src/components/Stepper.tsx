import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius } from '../theme';
import { select } from './haptics';
import { clamp, round1 } from '../lib/format';

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  precision?: 0 | 1;
}

export function Stepper({ label, value, onChange, step = 1, min = 0, max = 999, suffix, precision = 1 }: Props) {
  const set = (v: number) => {
    select();
    onChange(round1(clamp(v, min, max)));
  };
  const display = precision === 0 ? Math.round(value).toString() : value.toFixed(1);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Pressable onPress={() => set(value - step)} style={styles.btn} hitSlop={8}>
          <Text style={styles.btnTxt}>−</Text>
        </Pressable>
        <View style={styles.valueBox}>
          <Text style={styles.value}>{display}</Text>
          {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
        </View>
        <Pressable onPress={() => set(value + step)} style={styles.btn} hitSlop={8}>
          <Text style={styles.btnTxt}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  label: { fontSize: 12, fontWeight: font.semibold, color: colors.textDim, letterSpacing: 0.4, marginBottom: 8, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface2, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 5 },
  btn: { width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface3 },
  btnTxt: { color: colors.crema, fontSize: 22, fontWeight: font.bold, marginTop: -2 },
  valueBox: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 3 },
  value: { color: colors.text, fontSize: 22, fontWeight: font.bold, fontVariant: ['tabular-nums'] },
  suffix: { color: colors.textDim, fontSize: 13, fontWeight: font.medium },
});
