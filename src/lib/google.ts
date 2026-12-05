import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Platform } from 'react-native';
import { api, online } from './api';
import { DEFAULT_PREFS, type Day, type Prefs } from './planner';
import { useStore } from './store';

// Closes the Google pop-up on web once it lands back on the app.
WebBrowser.maybeCompleteAuthSession();

/** OAuth client IDs from .env. Each platform needs its own; see README. */
const IDS = {
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
};
const mine = Platform.OS === 'ios' ? IDS.ios : Platform.OS === 'android' ? IDS.android : IDS.web;
/** Google sign-in needs the server and a client ID for this platform. */
export const googleReady = online && !!mine;

type AuthResult = { token: string; returning: boolean; email: string | null; prefs: Prefs | null; week: Day[] | null; weekStart: string | null };

/**
 * Google sign-in for a family. `onDone(returning)` runs after the server answers:
 * a returning account has had its saved plan loaded onto this phone.
 */
export function useGoogleSignIn(onDone: (returning: boolean) => void) {
  const unset = 'not-set';
  const [request, , prompt] = Google.useIdTokenAuthRequest({
    webClientId: IDS.web || unset, iosClientId: IDS.ios || unset, androidClientId: IDS.android || unset,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signIn() {
    setError('');
    setBusy(true);
    try {
      const res = await prompt();
      if (res.type === 'cancel' || res.type === 'dismiss') return;
      const idToken = res.type === 'success' ? res.params.id_token : '';
      if (!idToken) { setError('Google sign-in did not finish. Try again.'); return; }
      const r = await api<AuthResult>('POST', '/auth/google', { idToken }, useStore.getState().homeToken || undefined);
      const st = useStore.getState();
      st.set({ homeToken: r.token, googleEmail: r.email ?? '' });
      if (r.returning && r.week?.length === 7 && r.weekStart) {
        st.set({ prefs: { ...DEFAULT_PREFS, ...r.prefs }, week: r.week, weekStart: r.weekStart, onboarded: true });
        st.rollWeek();
      }
      onDone(r.returning);
    } catch {
      setError('Could not sign in. Check the internet and try again.');
    } finally {
      setBusy(false);
    }
  }

  return { ready: googleReady && !!request, busy, error, signIn };
}
