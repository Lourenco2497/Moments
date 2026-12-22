import { Fredoka_600SemiBold, useFonts as useFredoka } from '@expo-google-fonts/fredoka';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  useFonts as useManrope,
} from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActionFeedbackToast } from '@/components/ui/ActionFeedbackToast';
import { useWalkTicker } from '@/hooks/useWalkTicker';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useWalkTicker();

  const [fredokaLoaded] = useFredoka({ Fredoka_600SemiBold });
  const [manropeLoaded] = useManrope({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  const fontsReady = fredokaLoaded && manropeLoaded;

  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="route/[id]" />
          <Stack.Screen name="poi/[id]" />
          <Stack.Screen name="moment/[id]" />
          <Stack.Screen name="walk/active" />
          <Stack.Screen name="walk/summary" />
          <Stack.Screen name="capture/index" />
          <Stack.Screen name="capture/details" />
          <Stack.Screen name="capture/feedback" />
          <Stack.Screen name="profile/walks" />
          <Stack.Screen name="profile/saved" />
          <Stack.Screen name="profile/moments" />
          <Stack.Screen name="profile/achievements" />
          <Stack.Screen name="profile/edit" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="community/group/[id]" />
          <Stack.Screen name="community/event/[id]" />
          <Stack.Screen name="community/challenge/[id]" />
          <Stack.Screen name="community/create-event" />
          <Stack.Screen name="search" options={{ presentation: 'modal' }} />
          <Stack.Screen name="notifications" options={{ presentation: 'modal' }} />
        </Stack>
        <ActionFeedbackToast />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
