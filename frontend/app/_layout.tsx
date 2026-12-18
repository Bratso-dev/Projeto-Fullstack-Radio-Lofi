import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { VT323_400Regular } from '@expo-google-fonts/vt323';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/context/AuthContext';
import { FavoritesProvider } from '../src/context/FavoritesContext';
import { PlayerProvider } from '../src/context/PlayerContext';
import { colors } from '../src/theme/tokens';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  // Superfícies do navegador também carregam o tema.
  const style = document.createElement('style');
  style.textContent = `
    html, body, #root { background: ${colors.night}; }
    ::selection { background: ${colors.pink}; color: ${colors.night}; }
    * { scrollbar-width: thin; scrollbar-color: ${colors.lineStrong} transparent; }
    *:focus { outline: none; }
  `;
  document.head.appendChild(style);
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ VT323_400Regular, SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_700Bold });

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.night }} />;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <FavoritesProvider>
          <PlayerProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.night }, animation: 'fade' }} />
          </PlayerProvider>
        </FavoritesProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
