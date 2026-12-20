import React from 'react';
import { Platform, Pressable as RNPressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { colors } from '../theme/tokens';

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((s: { pressed: boolean; hovered: boolean; focused: boolean }) => StyleProp<ViewStyle>);
};

/** Pressable com estados de hover/press/foco visíveis no web e feedback tátil no toque. */
export const Tap: React.FC<Props> = ({ style, ...rest }) => (
  <RNPressable
    accessibilityRole="button"
    {...rest}
    style={(state) => {
      const s = state as { pressed: boolean; hovered?: boolean; focused?: boolean };
      const resolved = typeof style === 'function'
        ? style({ pressed: s.pressed, hovered: !!s.hovered, focused: !!s.focused })
        : style;
      return [
        resolved,
        Platform.OS === 'web' && ({ cursor: rest.disabled ? 'default' : 'pointer' } as ViewStyle),
        s.focused && Platform.OS === 'web' && { boxShadow: `0 0 0 2px ${colors.night}, 0 0 0 4px ${colors.cyan}` } as ViewStyle,
        s.pressed && { opacity: 0.75, transform: [{ scale: 0.97 }] },
        rest.disabled && { opacity: 0.45 },
      ];
    }}
  />
);
