import React, { useEffect, useMemo, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../theme/tokens';

const STATION_SPEEDS: Record<string, number> = {
  'lofi-chill': 0.75,
  vaporwave: 0.6,
  'lofi-br': 0.9,
  'midnight-rnb': 1.4,
};

interface Props {
  isPlaying: boolean;
  color: string;
  stationSlug?: string;
  barCount?: number;
}

/** Barras em "pixels" que respiram com a música; param em linha baixa quando pausado. */
export const AudioVisualizer: React.FC<Props> = ({ isPlaying, color, stationSlug, barCount = 40 }) => {
  const speed = STATION_SPEEDS[stationSlug ?? ''] ?? 1;
  const values = useRef(Array.from({ length: barCount }, () => new Animated.Value(0.08))).current;

  const shape = useMemo(() => values.map((_, i) => {
    const mid = barCount / 2;
    const fromCenter = Math.abs(i - mid) / mid;
    return {
      peak: 1 - fromCenter * 0.55,
      duration: Math.round(1000 * speed * (0.55 + (i % 6) * 0.11)),
      delay: (i % 5) * 70,
    };
  }), [values, barCount, speed]);

  useEffect(() => {
    if (!isPlaying) {
      Animated.parallel(values.map((v) => Animated.timing(v, { toValue: 0.08, duration: 500, easing: Easing.out(Easing.exp), useNativeDriver: true }))).start();
      return;
    }
    const loops = values.map((v, i) => Animated.loop(Animated.sequence([
      Animated.delay(shape[i].delay),
      Animated.timing(v, { toValue: shape[i].peak * (0.55 + ((i * 7) % 5) / 10), duration: shape[i].duration / 2, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.15 + ((i * 3) % 4) / 20, duration: shape[i].duration / 2, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ])));
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [isPlaying, values, shape]);

  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {values.map((v, i) => (
        <Animated.View
          key={i}
          style={[styles.bar, { opacity: isPlaying ? 0.95 : 0.35, transform: [{ scaleY: v }] }]}
        >
          {/* Base na cor da estação, topo em rosa: o degradê é revelado conforme a barra sobe. */}
          <LinearGradient colors={[colors.pink, color]} style={StyleSheet.absoluteFill} />
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { height: 48, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, width: '100%' },
  // origem da escala na base: altura cheia + translate via transformOrigin
  bar: { flex: 1, maxWidth: 10, height: '100%', borderTopLeftRadius: 2, borderTopRightRadius: 2, overflow: 'hidden', transformOrigin: 'bottom' },
});
