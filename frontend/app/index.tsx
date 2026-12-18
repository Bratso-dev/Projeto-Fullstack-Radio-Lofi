import Head from 'expo-router/head';
import React from 'react';
import { View } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { RadioScreen } from '../src/screens/RadioScreen';
import { WelcomeScreen } from '../src/screens/WelcomeScreen';
import { colors } from '../src/theme/tokens';

export default function Index() {
  const { status, hasEntered } = useAuth();
  return (
    <>
      <Head><title>Lo-Fi Radio</title></Head>
      {status === 'loading' ? <View style={{ flex: 1, backgroundColor: colors.night }} /> : hasEntered ? <RadioScreen /> : <WelcomeScreen />}
    </>
  );
}
