import { AnekDevanagari_500Medium, AnekDevanagari_700Bold } from '@expo-google-fonts/anek-devanagari';
import { AnekLatin_600SemiBold, AnekLatin_700Bold } from '@expo-google-fonts/anek-latin';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import '../lib/google'; // finishes the Google pop-up on web, whichever page it returns to
import { useStore } from '../lib/store';
import { openOnTap } from '../lib/remind';
import { startSync } from '../lib/sync';
import { C } from '../theme';
import { Toaster } from '../ui/Toast';

export default function Layout() {
  const [fonts, fontError] = useFonts({
    AnekDevanagari_500Medium, AnekDevanagari_700Bold, AnekLatin_600SemiBold, AnekLatin_700Bold,
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const ready = () => { useStore.getState().rollWeek(); setLoaded(true); };
    if (useStore.persist.hasHydrated()) ready();
    return useStore.persist.onFinishHydration(ready);
  }, []);
  useEffect(() => (loaded ? startSync() : undefined), [loaded]);
  useEffect(() => (loaded ? openOnTap((url) => router.push(url as '/cook')) : undefined), [loaded]);

  if (!loaded || !(fonts || fontError)) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground } }} />
      <Toaster />
    </>
  );
}
