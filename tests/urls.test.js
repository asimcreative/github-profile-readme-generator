import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanHex,
  clamp,
  capsuleRenderUrl,
  typingSvgUrl,
  encodeTypingValue,
  shieldsEscape,
  shieldsBadgeUrl,
  skillIconsUrl,
  statsCardUrl,
  streakCardUrl,
  topLangsUrl,
  profileViewsUrl,
  cleanUsername,
  cleanOrigin,
} from '../js/lib/urls.js';

test('cleanHex accepts 3/6/8 digit colours with or without #', () => {
  assert.equal(cleanHex('#00DCA0'), '00dca0');
  assert.equal(cleanHex('fff'), 'fff');
  assert.equal(cleanHex('#00dca0ff'), '00dca0ff');
  assert.equal(cleanHex('nope', 'abcdef'), 'abcdef');
  assert.equal(cleanHex('', '123456'), '123456');
  assert.equal(cleanHex(undefined), '000000');
});

test('clamp rounds, bounds and falls back', () => {
  assert.equal(clamp(500, 80, 400, 1), 400);
  assert.equal(clamp(10, 80, 400, 1), 80);
  assert.equal(clamp('120.6', 80, 400, 1), 121);
  assert.equal(clamp('abc', 80, 400, 180), 180);
});

test('capsuleRenderUrl builds a gradient header', () => {
  const url = capsuleRenderUrl({ type: 'waving', color1: '#00dca0', color2: '#00a67d', height: 200 });
  assert.equal(
    url,
    'https://capsule-render.vercel.app/api?type=waving&color=0:00dca0,100:00a67d&height=200&section=header',
  );
});

test('capsuleRenderUrl encodes banner text with %20, not +', () => {
  const url = capsuleRenderUrl({ text: 'Hi & welcome #1', fontColor: '#000', animation: 'fadeIn' });
  assert.match(url, /text=Hi%20%26%20welcome%20%231/);
  assert.match(url, /fontColor=000/);
  assert.match(url, /animation=fadeIn/);
  assert.ok(!url.includes('+'));
});

test('capsuleRenderUrl falls back on unknown type and supports footer reversal', () => {
  const url = capsuleRenderUrl({ type: 'javascript:alert(1)', section: 'footer', reversal: true });
  assert.match(url, /type=waving/);
  assert.match(url, /section=footer/);
  assert.match(url, /reversal=true/);
  assert.match(url, /height=100/);
});

test('capsuleRenderUrl drops animation when there is no text', () => {
  const url = capsuleRenderUrl({ animation: 'twinkling' });
  assert.ok(!url.includes('animation'));
});

test('encodeTypingValue uses + for spaces and escapes ; and +', () => {
  assert.equal(encodeTypingValue('Full stack dev'), 'Full+stack+dev');
  assert.equal(encodeTypingValue('C++; Go'), 'C%2B%2B%3B+Go');
  assert.equal(encodeTypingValue('Fira Code'), 'Fira+Code');
});

test('typingSvgUrl joins lines with a raw semicolon', () => {
  const url = typingSvgUrl({ lines: ['Hello world', '', '  Laravel & Vue  '], color: '#00dca0' });
  assert.ok(url.startsWith('https://readme-typing-svg.demolab.com?font=Fira+Code&'));
  assert.ok(url.endsWith('&lines=Hello+world;Laravel+%26+Vue'));
  assert.match(url, /color=00DCA0/);
  assert.match(url, /center=true/);
});

test('typingSvgUrl returns an empty string without lines', () => {
  assert.equal(typingSvgUrl({ lines: [] }), '');
  assert.equal(typingSvgUrl({ lines: ['   '] }), '');
  assert.equal(typingSvgUrl(), '');
});

test('typingSvgUrl rejects unknown fonts', () => {
  const url = typingSvgUrl({ lines: ['x'], font: 'Comic"><script>' });
  assert.match(url, /font=Fira\+Code/);
});

test('shieldsEscape doubles dashes and underscores', () => {
  assert.equal(shieldsEscape('dev-to'), 'dev--to');
  assert.equal(shieldsEscape('snake_case'), 'snake__case');
  assert.equal(shieldsEscape('Stack Overflow'), 'Stack%20Overflow');
  assert.equal(shieldsEscape('C#/.NET'), 'C%23%2F.NET');
});

test('shieldsBadgeUrl builds a label-only badge', () => {
  const url = shieldsBadgeUrl({ label: 'LinkedIn', color: '#0A66C2', logo: 'linkedin' });
  assert.equal(
    url,
    'https://img.shields.io/badge/LinkedIn-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white',
  );
});

test('shieldsBadgeUrl honours style and omits logoColor without a logo', () => {
  const url = shieldsBadgeUrl({ label: 'Website', color: '00dca0', style: 'flat-square' });
  assert.equal(url, 'https://img.shields.io/badge/Website-00dca0?style=flat-square');
});

test('skillIconsUrl de-duplicates and lower-cases ids', () => {
  assert.equal(
    skillIconsUrl(['JS', 'ts', 'js', ' react '], { theme: 'light', perLine: 8 }),
    'https://skillicons.dev/icons?i=js,ts,react&theme=light&perline=8',
  );
  assert.equal(skillIconsUrl([]), '');
});

test('cleanUsername strips @ and illegal characters', () => {
  assert.equal(cleanUsername('@octo-cat'), 'octo-cat');
  assert.equal(cleanUsername('bad user/<x>'), 'baduserx');
  assert.equal(cleanUsername('a'.repeat(50)).length, 39);
});

test('cleanOrigin normalises self-hosted instances', () => {
  const fallback = 'https://example.com';
  assert.equal(cleanOrigin('', fallback), fallback);
  assert.equal(cleanOrigin('stats.example.dev/', fallback), 'https://stats.example.dev');
  assert.equal(cleanOrigin('http://localhost:9000//', fallback), 'http://localhost:9000');
  assert.equal(cleanOrigin('https://', fallback), fallback);
});

test('stats card URLs include username, theme and border flag', () => {
  const opts = { username: 'octocat', theme: 'tokyonight', hideBorder: true };
  assert.equal(
    statsCardUrl(opts),
    'https://github-readme-stats.vercel.app/api?username=octocat&show_icons=true&theme=tokyonight&hide_border=true&count_private=true',
  );
  assert.equal(
    streakCardUrl(opts),
    'https://github-readme-streak-stats.herokuapp.com/?user=octocat&theme=tokyonight&hide_border=true',
  );
  assert.equal(
    topLangsUrl({ username: 'octocat', theme: 'nope' }),
    'https://github-readme-stats.vercel.app/api/top-langs/?username=octocat&layout=compact&theme=default',
  );
});

test('stats card URLs are empty without a username', () => {
  assert.equal(statsCardUrl({}), '');
  assert.equal(streakCardUrl({ username: '' }), '');
  assert.equal(topLangsUrl({ username: '@' }), '');
  assert.equal(profileViewsUrl({}), '');
});

test('stats card URLs respect a custom instance', () => {
  const url = statsCardUrl({ username: 'octocat', origin: 'my-stats.vercel.app' });
  assert.ok(url.startsWith('https://my-stats.vercel.app/api?username=octocat'));
});

test('profileViewsUrl encodes the label', () => {
  assert.equal(
    profileViewsUrl({ username: 'octocat', color: '#00a67d', style: 'for-the-badge' }),
    'https://komarev.com/ghpvc/?username=octocat&label=Profile%20views&color=00a67d&style=for-the-badge',
  );
});

test('cleanOrigin refuses non-http schemes', () => {
  const fallback = 'https://example.com';
  assert.equal(cleanOrigin('javascript:alert(1)', fallback), fallback);
  assert.equal(cleanOrigin('https:', fallback), fallback);
  assert.equal(cleanOrigin('localhost:9000', fallback), 'https://localhost:9000');
});
