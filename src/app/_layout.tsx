import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '../components/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerBackTitle: 'Geri', headerTintColor: colors.primary }}>
        <Stack.Screen name="index" options={{ title: 'İstanbul → Antalya' }} />
        <Stack.Screen name="flights/[id]" options={{ title: 'Uçuş detayı' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
