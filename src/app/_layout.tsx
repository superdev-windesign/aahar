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
import { Skeleton } from '../ui/kit';
import { View } from 'react-native';

/** What shows for the moment the app loads its fonts and saved plan: the outline of the Today page. */
function StartSkeleton() {
  return (
    <View style={{ flex: 1, backgroundColor: C.ground, padding: 20, paddingTop: 64, gap: 14, width: '100%', maxWidth: 520, alignSelf: 'center' }}>
      <Skeleton w="40%" h={14} />
      <Skeleton w="65%" h={32} />
      <Skeleton h={120} radius={20} />
      <Skeleton w="45%" h={20} />
      {[0, 1, 2].map((k) => (
        <View key={k} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.card, borderRadius: 16, padding: 14 }}>
          <Skeleton w={60} h={60} radius={30} />
          <View style={{ flex: 1, gap: 8 }}><Skeleton w="35%" h={12} /><Skeleton w="75%" h={18} /><Skeleton w="55%" h={12} /></View>
        </View>
      ))}
    </View>
  );
}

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

  if (!loaded || !(fonts || fontError)) return <StartSkeleton />;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground } }} />
      <Toaster />
    </>
  );
}
