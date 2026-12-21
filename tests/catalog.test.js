import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, SKILL_IDS, SOCIALS, SOCIAL_BY_ID, socialProfileUrl, svgLogo } from '../js/lib/catalog.js';
import { shieldsBadgeUrl } from '../js/lib/urls.js';

test('skill ids are unique, lower-case and URL-safe', () => {
  assert.equal(SKILL_IDS.size, SKILLS.length);
  for (const s of SKILLS) assert.match(s.id, /^[a-z0-9]+$/, s.id);
});

test('the requested core skill ids are all present', () => {
  const required = 'js ts react nextjs vue nodejs php laravel python django java go rust mysql postgres mongodb redis docker kubernetes aws gcp azure linux git github githubactions vscode figma tailwind bootstrap html css sass wordpress flutter dart kotlin swift nginx vercel'.split(' ');
  for (const id of required) assert.ok(SKILL_IDS.has(id), id);
});

test('social ids are unique and templates contain a placeholder', () => {
  assert.equal(Object.keys(SOCIAL_BY_ID).length, SOCIALS.length);
  for (const s of SOCIALS) assert.ok(s.url.includes('{v}'), s.id);
});

test('socialProfileUrl builds profile links from handles', () => {
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.github, 'octocat'), 'https://github.com/octocat');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.x, '@handle'), 'https://x.com/handle');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.medium, '@writer'), 'https://medium.com/@writer');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.stackoverflow, '123/me'), 'https://stackoverflow.com/users/123/me');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.github, '  '), '');
});

test('socialProfileUrl accepts pasted profile URLs', () => {
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.linkedin, 'https://www.linkedin.com/in/someone/'), 'https://www.linkedin.com/in/someone');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.github, 'https://github.com/octocat'), 'https://github.com/octocat');
});

test('socialProfileUrl cleans up links copied from the address bar', () => {
  const cases = [
    ['linkedin', 'https://www.linkedin.com/in/someone/?originalSubdomain=pk', 'https://www.linkedin.com/in/someone'],
    ['linkedin', 'linkedin.com/in/someone', 'https://www.linkedin.com/in/someone'],
    ['linkedin', 'https://www.linkedin.com/company/acme/', 'https://www.linkedin.com/company/acme'],
    ['x', 'https://x.com/handle?s=20', 'https://x.com/handle'],
    ['x', 'https://twitter.com/handle?s=20', 'https://x.com/handle'],
    ['youtube', 'https://www.youtube.com/channel/UC123', 'https://www.youtube.com/channel/UC123'],
    ['youtube', 'https://m.youtube.com/@name#about', 'https://www.youtube.com/@name'],
    ['facebook', 'https://www.facebook.com/profile.php?id=1000&ref=x', 'https://www.facebook.com/profile.php?id=1000'],
  ];
  for (const [id, input, expected] of cases) assert.equal(socialProfileUrl(SOCIAL_BY_ID[id], input), expected, input);
});

test('socialProfileUrl encodes odd characters in handles', () => {
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.github, 'a b"<x>'), 'https://github.com/a%20b%22%3Cx%3E');
});

test('website entries must be http(s)', () => {
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.website, 'example.com'), 'https://example.com/');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.website, 'https://example.com/me'), 'https://example.com/me');
  assert.equal(socialProfileUrl(SOCIAL_BY_ID.website, 'javascript:alert(1)'), '');
});

test('custom data URI logos are percent-encoded into the badge URL', () => {
  const logo = svgLogo('<svg xmlns="http://www.w3.org/2000/svg"/>');
  assert.match(logo, /^data:image\/svg\+xml;base64,/);
  const url = shieldsBadgeUrl({ label: 'LinkedIn', color: '0A66C2', logo: SOCIAL_BY_ID.linkedin.logo });
  assert.match(url, /logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2C[A-Za-z0-9%]+&logoColor=white$/);
});
