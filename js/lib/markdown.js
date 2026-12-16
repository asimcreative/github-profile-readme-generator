/**
 * Turns the form state into the final README.md text.
 *
 * Rules of thumb:
 * - Anything the user typed that lands inside an HTML tag is HTML-escaped.
 * - Free text fields (about, list items) are treated as Markdown on purpose,
 *   so people can add links or bold text. Only table cells get escaped.
 * - Sections with no content are skipped entirely, so a half-filled form
 *   still produces a tidy file.
 */

import {
  capsuleRenderUrl,
  typingSvgUrl,
  shieldsBadgeUrl,
  skillIconsUrl,
  statsCardUrl,
  streakCardUrl,
  topLangsUrl,
  profileViewsUrl,
} from './urls.js';
import { SOCIALS, SKILL_IDS, socialProfileUrl } from './catalog.js';

export const GENERATOR_URL = 'https://asimcreative.github.io/github-profile-readme-generator/';

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for use inside HTML elements and attribute values. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** Escape a Markdown table cell: pipes split cells and newlines end rows. */
export function escapeTableCell(value) {
  return String(value ?? '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

/** Escape text used as Markdown link text. */
export function escapeLinkText(value) {
  return String(value ?? '').replace(/([\\[\]])/g, '\\$1').trim();
}

/** Only http(s) URLs are allowed into links. Returns "" otherwise. */
export function safeHref(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const withScheme = /^https?:\/\//i.test(raw) ? raw : /^[a-z][a-z0-9+.-]*:/i.test(raw) ? '' : `https://${raw}`;
  if (!withScheme) return '';
  try {
    const url = new URL(withScheme);
    return url.hostname ? url.href : '';
  } catch {
    return '';
  }
}

/** Split a textarea value (or pass an array through) into trimmed, non-empty lines. */
export function toLines(value) {
  const list = Array.isArray(value) ? value : String(value ?? '').split(/\r?\n/);
  return list.map((l) => String(l).trim()).filter(Boolean);
}

function heading(text, emoji, useEmoji) {
  return `## ${useEmoji && emoji ? `${emoji} ` : ''}${text}`;
}

function img(src, alt, extra = '') {
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${extra ? ` ${extra}` : ''} />`;
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

export function bannerSection(state) {
  const b = state.banner || {};
  if (!b.enabled) return '';
  const src = capsuleRenderUrl({ ...b, section: 'header' });
  return `<p align="center">\n  ${img(src, 'Header', 'width="100%"')}\n</p>`;
}

export function introSection(state) {
  const p = state.profile || {};
  const name = String(p.name ?? '').trim();
  const greeting = String(p.greeting ?? '').trim();
  const title = String(p.title ?? '').trim();
  const lines = [];
  if (name || greeting) {
    const text = [greeting, name].filter(Boolean).join(' ');
    lines.push(`<h1 align="center">${escapeHtml(text)}</h1>`);
  }
  if (title) lines.push(`<h3 align="center">${escapeHtml(title)}</h3>`);
  return lines.join('\n');
}

export function typingSection(state) {
  const t = state.typing || {};
  if (!t.enabled) return '';
  const src = typingSvgUrl({ ...t, lines: toLines(t.lines) });
  if (!src) return '';
  return `<p align="center">\n  ${img(src, 'Typing SVG')}\n</p>`;
}

export function badgesSection(state) {
  const values = state.socials || {};
  const style = state.badgeStyle;
  const badges = [];
  for (const social of SOCIALS) {
    const href = socialProfileUrl(social, values[social.id]);
    if (!href) continue;
    const src = shieldsBadgeUrl({
      label: social.label,
      color: social.color,
      logo: social.logo,
      logoColor: social.logoColor,
      style,
    });
    badges.push(`  <a href="${escapeHtml(href)}">${img(src, social.label)}</a>`);
  }

  const stats = state.stats || {};
  if (stats.views) {
    const src = profileViewsUrl({
      username: state.profile?.username,
      color: state.banner?.color1,
      style,
    });
    if (src) badges.push(`  ${img(src, 'Profile views')}`);
  }

  if (badges.length === 0) return '';
  return `<p align="center">\n${badges.join('\n')}\n</p>`;
}

export function aboutSection(state) {
  const a = state.about || {};
  const emoji = state.headingEmoji !== false;
  const text = String(a.text ?? '').trim();
  const bullets = [
    ...toLines(a.working).map((v) => `- ${emoji ? '🔭 ' : ''}Currently working on ${v}`),
    ...toLines(a.learning).map((v) => `- ${emoji ? '🌱 ' : ''}Currently learning ${v}`),
    ...toLines(a.askMe).map((v) => `- ${emoji ? '💬 ' : ''}Ask me about ${v}`),
  ];
  const funFact = String(a.funFact ?? '').trim();
  if (funFact) bullets.push(`- ${emoji ? '⚡ ' : ''}Fun fact: ${funFact}`);

  if (!text && bullets.length === 0) return '';
  const parts = [heading('About me', '🧑‍💻', emoji)];
  if (text) parts.push(text);
  if (bullets.length) parts.push(bullets.join('\n'));
  return parts.join('\n\n');
}

export function skillsSection(state) {
  const s = state.skills || {};
  const ids = (s.ids || []).filter((id) => SKILL_IDS.has(id));
  const src = skillIconsUrl(ids, { theme: s.theme, perLine: s.perLine });
  if (!src) return '';
  return [
    heading('Tech stack', '🛠️', state.headingEmoji !== false),
    `<p align="center">\n  <a href="https://skillicons.dev">\n    ${img(src, 'My skills')}\n  </a>\n</p>`,
  ].join('\n\n');
}

export function statsSection(state) {
  const s = state.stats || {};
  const username = state.profile?.username;
  const opts = { username, theme: s.theme, hideBorder: s.hideBorder };
  const cards = [];
  if (s.stats) {
    const src = statsCardUrl({ ...opts, origin: s.statsOrigin });
    if (src) cards.push(`  ${img(src, 'GitHub stats', 'height="165"')}`);
  }
  if (s.topLangs) {
    const src = topLangsUrl({ ...opts, origin: s.statsOrigin });
    if (src) cards.push(`  ${img(src, 'Top languages', 'height="165"')}`);
  }
  if (s.streak) {
    const src = streakCardUrl({ ...opts, origin: s.streakOrigin });
    if (src) cards.push(`  ${img(src, 'GitHub streak', 'height="165"')}`);
  }
  if (cards.length === 0) return '';
  return [heading('GitHub stats', '📊', state.headingEmoji !== false), `<p align="center">\n${cards.join('\n')}\n</p>`].join(
    '\n\n',
  );
}

export function projectsSection(state) {
  const rows = (state.projects || [])
    .map((p) => ({
      name: String(p?.name ?? '').trim(),
      url: safeHref(p?.url),
      description: escapeTableCell(p?.description),
      tech: escapeTableCell(p?.tech),
    }))
    .filter((p) => p.name);
  if (rows.length === 0) return '';

  const body = rows.map((p) => {
    const name = escapeTableCell(escapeLinkText(p.name));
    const cell = p.url ? `[${name}](${p.url})` : `**${name}**`;
    return `| ${cell} | ${p.description || '-'} | ${p.tech || '-'} |`;
  });
  return [
    heading('Featured projects', '🚀', state.headingEmoji !== false),
    ['| Project | Description | Tech |', '| --- | --- | --- |', ...body].join('\n'),
  ].join('\n\n');
}

export function footerSection(state) {
  const parts = [];
  if (state.footer?.wave) {
    const src = capsuleRenderUrl({
      type: state.banner?.type === 'transparent' ? 'waving' : state.banner?.type || 'waving',
      color1: state.banner?.color1,
      color2: state.banner?.color2,
      section: 'footer',
      height: 100,
    });
    parts.push(`<p align="center">\n  ${img(src, 'Footer', 'width="100%"')}\n</p>`);
  }
  if (state.footer?.credit) {
    parts.push(`<p align="center"><sub>Made with <a href="${GENERATOR_URL}">GitHub Profile README Generator</a></sub></p>`);
  }
  return parts.join('\n\n');
}

/** The order sections appear in the README. */
export const SECTIONS = [
  bannerSection,
  introSection,
  typingSection,
  badgesSection,
  aboutSection,
  skillsSection,
  statsSection,
  projectsSection,
  footerSection,
];

/**
 * Build the complete README.md text.
 * @param {object} state
 * @returns {string}
 */
export function buildReadme(state) {
  const body = SECTIONS.map((fn) => fn(state || {}))
    .filter((s) => s && s.trim())
    .join('\n\n');
  return body ? `${body}\n` : '';
}
