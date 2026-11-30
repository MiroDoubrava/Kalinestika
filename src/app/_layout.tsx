import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { AppStoreProvider, useAppStore } from '@/store/app-store';

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { ready } = useAppStore();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.accent,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="exercise/[id]" options={{ title: 'Cvik' }} />
      <Stack.Screen name="skill/[id]" options={{ title: 'Dovednost' }} />
      <Stack.Screen name="plan/[id]" options={{ title: 'Plán' }} />
      <Stack.Screen name="plan/edit" options={{ title: 'Upravit plán', presentation: 'modal' }} />
      <Stack.Screen
        name="workout/[planId]"
        options={{ title: 'Trénink', gestureEnabled: false, headerBackVisible: false }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppStoreProvider>
        <StatusBar style="auto" />
        <RootStack />
      </AppStoreProvider>
    </ThemeProvider>
  );
}
