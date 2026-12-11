import { api, online } from './api';
import { iso } from './dates';
import { useStore, type Cook } from './store';

type HomeStatus = {
  cooks: { id: number; name: string; lang: 'hi' | 'en'; phone?: string; canReport: boolean }[];
  today: { cookId: number; seenAt: string | null; done: Record<string, boolean>; finished: string[] }[];
};

let creating: Promise<string> | null = null;
/** Creates this family's home on the server the first time it is needed. */
async function homeToken(): Promise<string> {
  const s = useStore.getState();
  if (s.homeToken) return s.homeToken;
  creating ??= api<{ token: string; homeId: number }>('POST', '/homes', { name: s.familyName || 'My home' })
    .then((r) => { useStore.getState().set({ homeToken: r.token, homeId: r.homeId }); return r.token; })
    .finally(() => { creating = null; });
  return creating;
}

/** The family's settings besides the week, so a new phone gets them back after sign-in. */
export type Profile = Pick<ReturnType<typeof useStore.getState>, 'lang' | 'faiths' | 'custom' | 'links' | 'cook' | 'cookCardHidden'>;
// The cook's mobile number never leaves the phone (privacy policy); it is only used to open WhatsApp.
const profileOf = (s: Profile): Profile => ({
  lang: s.lang, faiths: s.faiths, custom: s.custom, links: s.links,
  cook: s.cook && { ...s.cook, phone: '' }, cookCardHidden: s.cookCardHidden,
});

export async function pushWeek() {
  const s = useStore.getState();
  const { week, weekStart, prefs, onboarded } = s;
  if (!online || !onboarded || week.length !== 7 || !weekStart) return;
  await api('PUT', '/homes/me/week', { week, weekStart, prefs, profile: profileOf(s) }, await homeToken());
}

/** Pulls today's cook report into the family's view. */
export async function refreshHome() {
  const { homeToken: token } = useStore.getState();
  if (!online || !token) return;
  const r = await api<HomeStatus>('GET', '/homes/me', undefined, token);
  const seen = r.today.some((t) => t.seenAt);
  const finished = [...new Set(r.today.flatMap((t) => t.finished))];
  const s = useStore.getState();
  s.set({ finished, cookSeen: seen ? iso(new Date()) : s.cookSeen });
  if (!r.cooks.length && s.cook) s.set({ cook: { ...s.cook, linked: false } });
  if (r.cooks.length && s.cook && !s.cook.linked) s.set({ cook: { ...s.cook, linked: true } });
  // The name and number she gave herself in her lobby replace what the family typed.
  const own = r.cooks[0];
  const c = useStore.getState().cook;
  if (own && c && own.phone && (own.phone !== c.phone.replace(/\D/g, '') || own.name !== c.name)) {
    s.set({ cook: { ...c, name: own.name, phone: own.phone } });
  }
}

export async function createInvite(c: Cook): Promise<string> {
  await pushWeek();
  const r = await api<{ code: string }>('POST', '/homes/me/invites', { cookName: c.name, lang: c.lang, canReport: c.canReport }, await homeToken());
  return r.code;
}

export async function clearFinished(item: string) {
  const { homeToken: token } = useStore.getState();
  if (online && token) await api('DELETE', `/homes/me/finished/${encodeURIComponent(item)}`, undefined, token);
}

/**
 * Signs this phone out of the family's Google account: the server forgets this phone's token,
 * and the phone forgets the plan (it stays on the server under the Google account).
 * A cook sign-in on the same phone is kept.
 */
export async function signOut() {
  const { homeToken: token, cookToken, cookRemind, reset, set } = useStore.getState();
  if (online && token) await api('DELETE', '/auth/token', undefined, token).catch(() => {});
  reset();
  set({ cookToken, cookRemind });
}

export async function eraseHome() {
  const { homeToken: token } = useStore.getState();
  if (online && token) await api('DELETE', '/homes/me', undefined, token);
}

/** Pilot usage log. Never blocks or fails the app. */
export function logEvent(name: string, data?: unknown) {
  const { homeToken: home, cookToken: cook } = useStore.getState();
  if (!online) return;
  if (home) api('POST', '/events', { name, data }, home).catch(() => {});
  else if (cook) api('POST', '/cook/events', { name, data }, cook).catch(() => {});
}

let timer: ReturnType<typeof setTimeout> | undefined;
/** Sends the week to the server shortly after it changes. Call once at start. */
export function startSync() {
  if (!online) return () => {};
  pushWeek().catch(() => {});
  return useStore.subscribe((s, prev) => {
    const same = (Object.keys(profileOf(s)) as (keyof Profile)[]).every((k) => s[k] === prev[k]);
    if (s.week === prev.week && s.onboarded === prev.onboarded && s.prefs === prev.prefs && same) return;
    clearTimeout(timer);
    timer = setTimeout(() => { pushWeek().catch(() => {}); if (s.week !== prev.week) logEvent('week_changed'); }, 1500);
  });
}

// ---- More than one family ----
export type RemoteFamily = { homeId: number; name: string; current: boolean };
type Opened = { homeId: number; name: string; token: string; prefs: unknown; week: unknown; weekStart: string | null; profile: Record<string, unknown> | null };

/** The families this person's account runs on the server. Empty when offline or not set up. */
export async function listFamilies(): Promise<RemoteFamily[]> {
  const { homeToken: token } = useStore.getState();
  if (!online || !token) return [];
  try { return (await api<{ families: RemoteFamily[] }>('GET', '/families', undefined, token)).families; } catch { return []; }
}

/** Makes a new family on the server, joined to the same account. Returns '' when it cannot. */
export async function createFamily(name: string): Promise<{ token: string; homeId: number }> {
  if (!online) return { token: '', homeId: 0 };
  try {
    const r = await api<{ token: string; homeId: number }>('POST', '/families', { name }, await homeToken());
    return r;
  } catch { return { token: '', homeId: 0 }; }
}

/** A family that is on the server but not yet on this phone: its sign-in and saved plan. */
export async function openFamily(homeId: number): Promise<Opened> {
  return api<Opened>('POST', `/families/${homeId}/open`, undefined, useStore.getState().homeToken);
}

/** Renames the open family, on this phone and on the server. */
export async function renameFamily(name: string) {
  useStore.getState().set({ familyName: name });
  const { homeToken: token } = useStore.getState();
  if (online && token) await api('PUT', '/homes/me/name', { name }, token).catch(() => {});
}

/** Sends the cook's name and number to the server, so the families she cooks for see them. */
export async function sendCookProfile() {
  const { cookToken, cookProfile } = useStore.getState();
  if (!online || !cookToken || !cookProfile) return;
  await api('PUT', '/cook/me', cookProfile, cookToken).catch(() => {});
}
