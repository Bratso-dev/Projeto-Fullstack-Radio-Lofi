import { X } from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, space } from '../theme/tokens';
import { Tap } from './Pressable';

interface Props {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: 'left' | 'right';
  children: React.ReactNode;
}

/** No celular sobe de baixo; em telas largas vira painel lateral. */
export const Sheet: React.FC<Props> = ({ visible, onClose, title, subtitle, side = 'right', children }) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width >= 768;

  return (
    <Modal visible={visible} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.root, wide ? { flexDirection: 'row', justifyContent: side === 'left' ? 'flex-start' : 'flex-end' } : { justifyContent: 'flex-end' }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar" accessibilityRole="button">
          <View style={styles.scrim} />
        </Pressable>
        <View
          accessibilityViewIsModal
          style={[
            styles.panel,
            wide
              ? { width: 400, height: '100%', paddingTop: space.xl + insets.top, borderLeftWidth: side === 'right' ? 1 : 0, borderRightWidth: side === 'left' ? 1 : 0 }
              : { maxHeight: '85%', borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, borderTopWidth: 1, paddingBottom: insets.bottom + space.md },
          ]}
        >
          {!wide && <View style={styles.grabber} />}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>{title}</Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
            <Tap onPress={onClose} accessibilityLabel="Fechar" hitSlop={8} style={({ hovered }) => [styles.close, hovered && { backgroundColor: colors.surfaceRaised }]}>
              <X size={20} color={colors.textMuted} />
            </Tap>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrim: { flex: 1, backgroundColor: colors.scrim },
  panel: { backgroundColor: colors.surface, borderColor: colors.line, paddingHorizontal: space.lg, paddingTop: space.md },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.lineStrong, marginBottom: space.md },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: space.lg, gap: space.md },
  title: { fontFamily: fonts.pixel, fontSize: 30, lineHeight: 32, color: colors.text },
  subtitle: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, marginTop: 2 },
  close: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
