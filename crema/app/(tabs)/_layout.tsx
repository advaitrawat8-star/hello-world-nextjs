import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, font, gradients, radius, shadow } from '../../src/theme';
import { press, tap } from '../../src/components/haptics';

const TABS = [
  { name: 'index', icon: 'cafe', label: 'Dial-In' },
  { name: 'beans', icon: 'flask', label: 'Beans' },
  { name: 'history', icon: 'albums', label: 'Shots' },
  { name: 'stats', icon: 'stats-chart', label: 'Stats' },
] as const;

function CenterButton() {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.center, aStyle]}>
      <Pressable
        onPressIn={() => (scale.value = withSpring(0.9))}
        onPressOut={() => (scale.value = withSpring(1))}
        onPress={() => {
          press();
          router.push('/pull');
        }}
      >
        <LinearGradient colors={gradients.crema} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.centerInner}>
          <Ionicons name="timer-outline" size={28} color="#2A1B0C" />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function TabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.barWrap, { paddingBottom: insets.bottom ? insets.bottom : 14 }]}>
      <View style={styles.bar}>
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.barTint} />
        <View style={styles.row}>
          {TABS.slice(0, 2).map((t) => (
            <TabItem key={t.name} tab={t} state={state} navigation={navigation} />
          ))}
          <View style={{ width: 64 }} />
          {TABS.slice(2).map((t) => (
            <TabItem key={t.name} tab={t} state={state} navigation={navigation} />
          ))}
        </View>
      </View>
      <CenterButton />
    </View>
  );
}

function TabItem({ tab, state, navigation }: any) {
  const route = state.routes.find((r: any) => r.name === tab.name);
  const index = state.routes.findIndex((r: any) => r.name === tab.name);
  const focused = state.index === index;
  return (
    <Pressable
      style={styles.item}
      onPress={() => {
        tap();
        const event = navigation.emit({ type: 'tabPress', target: route?.key, canPreventDefault: true });
        if (!focused && !event.defaultPrevented) navigation.navigate(tab.name);
      }}
    >
      <Ionicons name={(focused ? tab.icon : `${tab.icon}-outline`) as any} size={22} color={focused ? colors.crema : colors.textFaint} />
      <Text style={[styles.label, focused && { color: colors.crema }]}>{tab.label}</Text>
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="beans" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="stats" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    width: '100%',
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    ...shadow.card,
  },
  barTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(17,14,10,0.72)' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8 },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { fontSize: 10.5, fontWeight: font.semibold, color: colors.textFaint, letterSpacing: 0.2 },
  center: { position: 'absolute', top: -24, alignSelf: 'center' },
  centerInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.bg,
    ...shadow.glow,
  },
});
