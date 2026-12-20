import React, { useRef, useState } from 'react';
import { GestureResponderEvent, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { colors } from '../theme/tokens';

/** Slider leve sem dependência extra: toque ou arraste para ajustar. Setas no teclado (web). */
export const VolumeBar: React.FC<{ value: number; color: string; onChange: (v: number) => void }> = ({ value, color, onChange }) => {
  const width = useRef(1);
  const [active, setActive] = useState(false);
  const fromEvent = (e: GestureResponderEvent) => onChange(Math.max(0, Math.min(1, e.nativeEvent.locationX / width.current)));

  return (
    <View
      style={styles.hit}
      onLayout={(e: LayoutChangeEvent) => { width.current = e.nativeEvent.layout.width || 1; }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(e) => { setActive(true); fromEvent(e); }}
      onResponderMove={fromEvent}
      onResponderRelease={() => setActive(false)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Volume"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(value + (e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1))}
      tabIndex={0}
      onKeyDown={(e) => {
        const key = (e.nativeEvent as unknown as { key?: string }).key ?? (e as unknown as { key?: string }).key;
        if (key === 'ArrowRight' || key === 'ArrowUp') onChange(Math.min(1, value + 0.05));
        if (key === 'ArrowLeft' || key === 'ArrowDown') onChange(Math.max(0, value - 0.05));
      }}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: `${value * 100}%`, backgroundColor: color }]} />
      </View>
      <View pointerEvents="none" style={[styles.thumb, { left: `${value * 100}%`, borderColor: color, transform: [{ translateX: -7 }, { scale: active ? 1.2 : 1 }] }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  hit: { height: 32, justifyContent: 'center', flex: 1 },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.lineStrong, overflow: 'hidden' },
  fill: { height: '100%' },
  thumb: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: colors.text, borderWidth: 2 },
});
