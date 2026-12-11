import assert from 'node:assert/strict';
import { test } from 'node:test';

// The store saves through AsyncStorage, which on Node falls back to a browser's localStorage.
const mem = new Map<string, string>();
(globalThis as { window?: unknown }).window = {
  localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } },
};

test('adding and switching families keeps each family’s own plan', async () => {
  const { useStore } = await import('../src/lib/store');
  const s = () => useStore.getState();
  s().set({ familyName: 'Our home', onboarded: true, homeToken: 'tok-a', cook: { name: 'Sunita', lang: 'hi', phone: '', via: 'app', canReport: true }, lang: 'hi' });
  s().generate();
  const ourWeek = s().week;

  s().addFamily('Parents', 'tok-b', 7);
  assert.equal(s().familyName, 'Parents');
  assert.equal(s().onboarded, false, 'the new family runs setup');
  assert.equal(s().cook, null);
  assert.equal(s().homeToken, 'tok-b');
  assert.equal(s().lang, 'hi', 'the phone language stays');
  assert.equal(s().families.length, 1);

  s().set({ onboarded: true, cook: { name: 'Ramu', lang: 'en', phone: '', via: 'app', canReport: false } });
  const ours = s().families[0];
  s().switchFamily(ours.id);
  assert.equal(s().familyName, 'Our home');
  assert.equal(s().cook?.name, 'Sunita');
  assert.equal(s().homeToken, 'tok-a');
  assert.deepEqual(s().week, ourWeek);
  assert.equal(s().families.length, 1);
  assert.equal(s().families[0].name, 'Parents');
  assert.equal(s().families[0].snap?.cook?.name, 'Ramu');
  assert.equal(s().families[0].homeId, 7);
});
