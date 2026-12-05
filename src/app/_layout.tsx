import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '../components/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerBackTitle: 'Geri', headerTintColor: colors.primary }}>
        {/* The tabs draw their own headers; the detail opens on top of them, from either tab. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="flights/[id]" options={{ title: 'Uçuş detayı' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
