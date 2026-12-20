import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { Tap } from '../../src/components/Pressable';
import { extractToken, useAuth } from '../../src/context/AuthContext';
import { colors, fonts, radius, space } from '../../src/theme/tokens';

/** Destino do redirect do Google no web (#token=...). No app nativo o token chega pelo openAuthSessionAsync. */
export default function AuthCallback() {
  const { completeSignIn } = useAuth();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') { router.replace('/'); return; }
    const { token } = extractToken(window.location.href);
    if (!token) { setFailed(true); return; }
    window.history.replaceState(null, '', '/');
    completeSignIn(token).then(() => router.replace('/'));
  }, [completeSignIn]);

  return (
    <View style={styles.root}>
      {failed ? (
        <>
          <Text style={styles.text}>O login com Google não foi concluído.</Text>
          <Tap onPress={() => router.replace('/')} style={styles.btn}>
            <Text style={styles.btnText}>Voltar ao início</Text>
          </Tap>
        </>
      ) : (
        <>
          <ActivityIndicator color={colors.cyan} />
          <Text style={styles.text}>Entrando na sua conta…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl },
  text: { fontFamily: fonts.body, fontSize: 16, color: colors.text, textAlign: 'center' },
  btn: { backgroundColor: colors.text, paddingHorizontal: space.xl, height: 48, borderRadius: radius.md, justifyContent: 'center' },
  btnText: { fontFamily: fonts.bold, fontSize: 15, color: colors.night },
});
