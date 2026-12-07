import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Platform } from 'react-native';
import { api, ApiError, online } from './api';
import { DEFAULT_PREFS, type Day, type Prefs } from './planner';
import { useStore } from './store';
import type { Profile } from './sync';
import { BY_ID } from '../data/recipes';

// Closes the Google pop-up on web once it lands back on the app.
WebBrowser.maybeCompleteAuthSession();

/** OAuth client IDs from .env. Each platform needs its own; see README. */
const IDS = {
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
};
const mine = Platform.OS === 'ios' ? IDS.ios : Platform.OS === 'android' ? IDS.android : IDS.web;
/**
 * Expo Go on a phone runs under Expo's own bundle ID and exp:// links, which Google refuses
 * ("Access blocked", invalid_request). Sign-in works only in our own build there.
 */
const inExpoGo = Platform.OS !== 'web' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
/** Google sign-in needs the server, a client ID for this platform, and our own app build. */
export const googleReady = online && !!mine && !inExpoGo;

type AuthResult = {
  token: string; returning: boolean; email: string | null;
  prefs: Prefs | null; week: Day[] | null; weekStart: string | null; profile: Partial<Profile> | null;
};

/**
 * Google sign-in for a family. `onDone(returning)` runs after the server answers:
 * a returning account has had its saved plan loaded onto this phone.
 */
export function useGoogleSignIn(onDone: (returning: boolean) => void) {
  const unset = 'not-set';
  const [request, , prompt] = Google.useIdTokenAuthRequest({
    webClientId: IDS.web || unset, iosClientId: IDS.ios || unset, androidClientId: IDS.android || unset,
    // On web the library would use the current page (…/welcome, …/home), which Google refuses
    // (redirect_uri_mismatch). Always send the bare site address, as registered in Google Cloud.
    ...(Platform.OS === 'web' && typeof window !== 'undefined' ? { redirectUri: window.location.origin } : {}),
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
        const p = r.profile ?? {};
        p.custom?.forEach((c) => { BY_ID[c.id] = c; });
        // The server never has the cook's number; keep the one on this phone, if any.
        if (p.cook) p.cook = { ...p.cook, phone: st.cook?.phone ?? '' };
        st.set({ ...p, prefs: { ...DEFAULT_PREFS, ...r.prefs }, week: r.week, weekStart: r.weekStart, onboarded: true });
        st.rollWeek();
      }
      onDone(r.returning);
    } catch (e) {
      // Say which side failed: a network error has no status; the server answers 503 when sign-in is off.
      const status = e instanceof ApiError ? e.status : 0;
      setError(status === 503 ? 'Google sign-in is not switched on at the server yet. Continue without signing in for now.'
        : status === 401 ? 'Google sign-in was not accepted. Try again, or continue without signing in.'
        : status ? 'The server had a problem. Try again in a minute.'
        : 'Could not reach the server. Check the internet and try again.');
    } finally {
      setBusy(false);
    }
  }

  return { ready: googleReady && !!request, busy, error, signIn };
}
