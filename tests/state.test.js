import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, normalizeState, presetState, PRESETS, getPath, setPath } from '../js/lib/state.js';
import { encodeState, decodeState, bytesToBase64Url, base64UrlToBytes, loadSaved, saveState, readLimited, STORAGE_KEY } from '../js/lib/share.js';
import { buildReadme } from '../js/lib/markdown.js';
import { SKILL_IDS } from '../js/lib/catalog.js';

test('normalizeState of garbage gives the defaults', () => {
  assert.deepEqual(normalizeState(null), defaultState());
  assert.deepEqual(normalizeState('nope'), defaultState());
  assert.deepEqual(normalizeState({}), defaultState());
});

test('normalizeState is idempotent on defaults and presets', () => {
  for (const id of Object.keys(PRESETS)) {
    const s = presetState(id);
    assert.deepEqual(normalizeState(s), s, id);
  }
});

test('normalizeState coerces types and drops unknown keys', () => {
  const s = normalizeState({
    profile: { name: 42, evil: 'x' },
    banner: { enabled: 'yes', height: '220' },
    typing: { lines: 'a\nb' },
    socials: { github: 'me', 'bad key': 'x', __proto__: { polluted: true } },
    skills: { ids: ['js', 'BAD ID', 'react'] },
    badgeStyle: 'neon',
    projects: [{ name: 'P', extra: 1 }, null],
    unknown: true,
  });
  assert.equal(s.profile.name, '42');
  assert.ok(!('evil' in s.profile));
  assert.equal(s.banner.enabled, true, 'non-boolean falls back to default');
  assert.equal(s.banner.height, 220);
  assert.deepEqual(s.typing.lines, ['a', 'b']);
  assert.deepEqual(s.socials, { github: 'me' });
  assert.deepEqual(s.skills.ids, ['js', 'react']);
  assert.equal(s.badgeStyle, 'for-the-badge');
  assert.deepEqual(s.projects, [
    { name: 'P', url: '', description: '', tech: '' },
    { name: '', url: '', description: '', tech: '' },
  ]);
  assert.ok(!('unknown' in s));
  assert.equal({}.polluted, undefined);
});

test('normalizeState caps long input', () => {
  const s = normalizeState({ profile: { name: 'x'.repeat(500) }, projects: Array(40).fill({ name: 'p' }) });
  assert.equal(s.profile.name.length, 80);
  assert.equal(s.projects.length, 12);
});

test('presets differ in the expected ways', () => {
  const minimal = presetState('minimal');
  const agency = presetState('agency');
  assert.equal(minimal.banner.enabled, false);
  assert.equal(minimal.stats.stats, false);
  assert.equal(minimal.headingEmoji, false);
  assert.equal(agency.banner.type, 'rect');
  assert.equal(agency.projects.length, 3);
  assert.equal(agency.socials.x, undefined, 'socials replaced, not merged');
  assert.deepEqual(presetState('does-not-exist'), defaultState());
});

test('every preset builds a non-empty README', () => {
  for (const id of Object.keys(PRESETS)) {
    const md = buildReadme(presetState(id));
    assert.ok(md.length > 100, id);
    assert.ok(md.includes('<h1 align="center">'), id);
  }
});

test('every skill in the catalogue survives saving and sharing', async () => {
  const s = defaultState();
  s.skills.ids = [...SKILL_IDS];
  assert.ok(s.skills.ids.length > 20);
  assert.deepEqual(normalizeState(s).skills.ids, [...SKILL_IDS]);
  assert.deepEqual((await decodeState(await encodeState(s))).skills.ids, [...SKILL_IDS]);
});

test('getPath / setPath work on nested keys without mutating', () => {
  const s = defaultState();
  assert.equal(getPath(s, 'banner.color1'), '#00dca0');
  assert.equal(getPath(s, 'missing.key'), undefined);
  const next = setPath(s, 'banner.color1', '#ffffff');
  assert.equal(next.banner.color1, '#ffffff');
  assert.equal(s.banner.color1, '#00dca0');
  assert.equal(setPath(s, '__proto__.polluted', 1), s);
  assert.equal({}.polluted, undefined);
});

test('base64url round trip handles every byte value', () => {
  const bytes = new Uint8Array(256).map((_, i) => i);
  const text = bytesToBase64Url(bytes);
  assert.match(text, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(base64UrlToBytes(text), bytes);
});

test('encodeState / decodeState round trip, including emoji and unicode', async () => {
  const s = presetState('developer');
  s.profile.name = 'Zoë 😀 Ñandú';
  const hash = await encodeState(s);
  assert.match(hash, /^c=[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodeState(`#${hash}`), s);
});

test('compressed hash is meaningfully shorter than plain JSON', async () => {
  const s = presetState('agency');
  const hash = await encodeState(s);
  assert.ok(hash.length < JSON.stringify(s).length, `${hash.length} vs ${JSON.stringify(s).length}`);
});

test('decodeState accepts the plain j= form and rejects junk', async () => {
  const json = new TextEncoder().encode(JSON.stringify({ profile: { name: 'Plain' } }));
  const decoded = await decodeState(`j=${bytesToBase64Url(json)}`);
  assert.equal(decoded.profile.name, 'Plain');
  assert.equal(await decodeState(''), null);
  assert.equal(await decodeState('#section-anchor'), null);
  assert.equal(await decodeState('c=not-really-deflate'), null);
  assert.equal(await decodeState('j=@@@'), null);
});

test('decodeState rejects a small hash that inflates past the size limit', async () => {
  // About 10 MB of JSON whitespace compresses to a hash well under the length limit.
  const json = new TextEncoder().encode(`{"profile":{"name":"Big"}${' '.repeat(10_000_000)}}`);
  const deflated = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const hash = `c=${bytesToBase64Url(deflated)}`;
  assert.ok(hash.length < 40_000, `hash is ${hash.length} characters`);
  assert.equal(await decodeState(hash), null);
});

test('readLimited stops reading an endless stream once it passes the limit', async () => {
  let pulls = 0;
  let cancelled = false;
  const endless = new ReadableStream({
    pull(controller) {
      pulls += 1;
      controller.enqueue(new Uint8Array(1024));
    },
    cancel() {
      cancelled = true;
    },
  });
  assert.equal(await readLimited(endless, 10_000), null);
  assert.ok(cancelled, 'the stream is cancelled');
  assert.ok(pulls < 20, `read ${pulls} chunks`);

  const small = new Blob([new Uint8Array([1, 2, 3]), new Uint8Array([4, 5])]).stream();
  assert.deepEqual(await readLimited(small, 5), new Uint8Array([1, 2, 3, 4, 5]));
});

test('loadSaved / saveState use the given storage and survive bad data', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
  assert.equal(loadSaved(storage), null);
  const s = presetState('minimal');
  assert.ok(saveState(s, storage));
  assert.deepEqual(loadSaved(storage), s);
  store.set(STORAGE_KEY, '{broken');
  assert.equal(loadSaved(storage), null);
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); } };
  assert.equal(loadSaved(throwing), null);
  assert.equal(saveState(s, throwing), false);
});
