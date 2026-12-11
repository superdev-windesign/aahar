import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { api, ApiError, online } from '../../lib/api';
import { codeFromClipboard } from '../../lib/installInvite';
import { sendCookProfile } from '../../lib/sync';
import { useStore } from '../../lib/store';
import { C, F } from '../../theme';
import { Btn, Field, Screen, T } from '../../ui/kit';

export default function CookJoin() {
  const { cookToken, set } = useStore();
  const linked = String(useLocalSearchParams<{ code?: string }>().code ?? '');
  const [code, setCode] = useState(linked);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '');

  const join = async (given?: string) => {
    setBusy(true);
    try {
      const r = await api<{ token: string }>('POST', '/cook/join', { code: given ?? clean }, cookToken || undefined);
      set({ cookToken: r.token });
      sendCookProfile();
      router.replace('/cook');
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? 'यह कोड सही नहीं है या पुराना हो गया। This code is wrong or expired.' : 'इंटरनेट देखें। Check the internet.');
    } finally { setBusy(false); }
  };

  // Opened from an invite link (aharproject://cook/join?code=…): join straight away.
  // Or, on iPhone after installing from the invite page, from the code it copied.
  useEffect(() => {
    if (!online) return;
    if (linked.length === 6) { const id = setTimeout(() => join(linked), 0); return () => clearTimeout(id); }
    let live = true;
    codeFromClipboard().then((c) => { if (live && c) { setCode(c); join(c); } });
    return () => { live = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the code in the link
  }, []);

  if (!online) {
    return (
      <Screen back title="कुक">
        <T>This build is not connected to a server, so a cook cannot join from her own phone.</T>
        <Btn title="Preview the cook's view" onPress={() => router.replace('/cook')} />
      </Screen>
    );
  }
  return (
    <Screen back title="कोड डालें" kicker="Enter the code"
      footer={<Btn title={busy ? '…' : 'जुड़ें · Join'} disabled={clean.length !== 6 || busy} onPress={() => join()} />}>
      <T style={{ fontFamily: F.hi, lineHeight: 26 }}>परिवार ने WhatsApp पर 6 अक्षर का कोड भेजा है।</T>
      <T v="sub">The family sent a 6-letter code on WhatsApp.</T>
      <Field label="Code" value={code} onChangeText={(v) => { setCode(v); setError(''); }} autoCapitalize="characters" autoCorrect={false} maxLength={8} />
      {error ? <T style={{ color: C.nonveg, fontFamily: F.hi }}>{error}</T> : null}
    </Screen>
  );
}
