import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '../components/Pressable';
import { useAuth } from '../context/AuthContext';
import { colors, fonts, R2_BACKGROUNDS, radius, space } from '../theme/tokens';

const GoogleMark = () => (
  <Svg width={18} height={18} viewBox="0 0 48 48">
    <Path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <Path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <Path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <Path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </Svg>
);

export const WelcomeScreen: React.FC = () => {
  const { signInWithGoogle, continueAsGuest, error } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [pending, setPending] = useState<'google' | 'guest' | null>(null);
  const titleSize = width >= 768 ? 112 : 76;

  const run = (kind: 'google' | 'guest', fn: () => Promise<void>) => async () => {
    setPending(kind);
    try { await fn(); } finally { setPending(null); }
  };

  return (
    <View style={styles.root}>
      <Image source={`${R2_BACKGROUNDS}/lofi-vaporwave-ANIMATION.gif`} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Cena animada em pixel art" />
      <LinearGradient
        colors={['rgba(10,8,32,0.2)', 'rgba(10,8,32,0.55)', 'rgba(10,8,32,0.96)']}
        locations={[0, 0.45, 0.85]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.content, { paddingBottom: insets.bottom + space.xl, paddingTop: insets.top + space.xl }]}>
        <View style={styles.copy}>
          <Text style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 0.86 }]} accessibilityRole="header">
            Lo-Fi{'\n'}<Text style={{ color: colors.pink }}>Radio</Text>
          </Text>
          <Text style={styles.lead}>Batidas tranquilas tocando ao vivo, 24 horas, para estudar, trabalhar ou só desacelerar.</Text>
        </View>

        <View style={styles.actions}>
          <Tap
            onPress={run('google', signInWithGoogle)}
            disabled={pending !== null}
            style={({ hovered }) => [styles.primary, hovered && { backgroundColor: '#FFFFFF' }]}
          >
            {pending === 'google' ? <ActivityIndicator color={colors.night} /> : <GoogleMark />}
            <Text style={styles.primaryText}>Entrar com Google</Text>
          </Tap>
          <Tap
            onPress={run('guest', continueAsGuest)}
            disabled={pending !== null}
            style={({ hovered }) => [styles.secondary, hovered && { borderColor: colors.cyan }]}
          >
            <Text style={styles.secondaryText}>Ouvir sem conta</Text>
          </Tap>
          {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
          <Text style={styles.note}>Com conta, suas favoritas e seu histórico acompanham você em qualquer aparelho.</Text>
        </View>

        <Text style={styles.footer}>
          Desenvolvido por{' '}
          <Text style={styles.link} onPress={() => Linking.openURL('https://caiodjss.github.io/bratso/')} accessibilityRole="link">Bratso</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: space.xl, width: '100%', maxWidth: 520, alignSelf: 'center' },
  copy: { marginBottom: space.xxl },
  title: { fontFamily: fonts.pixel, color: colors.text, letterSpacing: 1 },
  lead: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.textMuted, marginTop: space.lg, maxWidth: 380 },
  actions: { gap: space.md },
  primary: { height: 54, borderRadius: radius.md, backgroundColor: colors.text, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md },
  primaryText: { fontFamily: fonts.bold, fontSize: 16, color: colors.night },
  secondary: { height: 54, borderRadius: radius.md, borderWidth: 1, borderColor: colors.lineStrong, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10,8,32,0.4)' },
  secondaryText: { fontFamily: fonts.medium, fontSize: 16, color: colors.text },
  error: { fontFamily: fonts.medium, fontSize: 14, color: colors.danger, textAlign: 'center' },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.textFaint, textAlign: 'center', marginTop: space.xs },
  footer: { fontFamily: fonts.body, fontSize: 12, color: colors.textFaint, textAlign: 'center', marginTop: space.xxl },
  link: { color: colors.pink, textDecorationLine: 'underline' },
});
