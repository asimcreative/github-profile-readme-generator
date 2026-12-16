/**
 * URL builders for the third-party image services a profile README uses.
 *
 * Every function here is pure: it takes plain options and returns a string.
 * That keeps them easy to test and safe to call on every keystroke.
 */

/** Strip a leading "#" and anything that is not a hex digit. */
export function cleanHex(value, fallback = '000000') {
  const hex = String(value ?? '')
    .trim()
    .replace(/^#/, '')
    .replace(/[^0-9a-f]/gi, '');
  if (hex.length === 3 || hex.length === 6 || hex.length === 8) return hex.toLowerCase();
  return fallback;
}

/** Clamp a number into a range, falling back when it is not finite. */
export function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/**
 * Serialise query parameters. Keys whose value is undefined, null or ""
 * are dropped so the URLs stay short and readable.
 */
export function toQuery(params, encode = encodeURIComponent) {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}=${encode(String(v))}`)
    .join('&');
}

/* ------------------------------------------------------------------ */
/* capsule-render.vercel.app                                           */
/* ------------------------------------------------------------------ */

export const CAPSULE_TYPES = [
  'waving',
  'wave',
  'rect',
  'rounded',
  'soft',
  'slice',
  'cylinder',
  'egg',
  'shark',
  'venom',
  'transparent',
];

export const CAPSULE_ANIMATIONS = ['none', 'fadeIn', 'scaleIn', 'blink', 'blinking', 'twinkling'];

/**
 * Build a capsule-render banner URL.
 *
 * @param {object} o
 * @param {string} [o.type]       banner shape, see CAPSULE_TYPES
 * @param {string} [o.color1]     gradient start (hex)
 * @param {string} [o.color2]     gradient end (hex); same as color1 for a flat fill
 * @param {number} [o.height]     px, 80..400
 * @param {string} [o.section]    "header" or "footer"
 * @param {string} [o.text]       optional headline drawn on the banner
 * @param {string} [o.desc]       optional sub-headline
 * @param {string} [o.fontColor]  hex
 * @param {number} [o.fontSize]   px
 * @param {string} [o.animation]  see CAPSULE_ANIMATIONS
 * @param {boolean}[o.reversal]   flip the shape (nice for footers)
 */
export function capsuleRenderUrl(o = {}) {
  const type = CAPSULE_TYPES.includes(o.type) ? o.type : 'waving';
  const c1 = cleanHex(o.color1, '00dca0');
  const c2 = cleanHex(o.color2, c1);
  const section = o.section === 'footer' ? 'footer' : 'header';
  const hasText = Boolean(o.text && String(o.text).trim());
  const animation = CAPSULE_ANIMATIONS.includes(o.animation) && o.animation !== 'none' ? o.animation : undefined;

  const params = {
    type,
    // "0:aaaaaa,100:bbbbbb" is capsule-render's custom gradient syntax.
    color: `0:${c1},100:${c2}`,
    height: clamp(o.height, 80, 400, section === 'footer' ? 100 : 180),
    section,
    reversal: o.reversal ? 'true' : undefined,
    text: hasText ? String(o.text).trim() : undefined,
    fontSize: hasText ? clamp(o.fontSize, 16, 90, 48) : undefined,
    fontColor: hasText ? cleanHex(o.fontColor, 'ffffff') : undefined,
    fontAlignY: hasText ? (section === 'footer' ? 65 : 38) : undefined,
    desc: hasText && o.desc ? String(o.desc).trim() : undefined,
    descSize: hasText && o.desc ? 18 : undefined,
    descAlignY: hasText && o.desc ? 58 : undefined,
    animation: hasText ? animation : undefined,
  };

  // capsule-render does not decode "+" as a space, so plain percent-encoding is used.
  // The gradient colon and comma are left readable on purpose.
  return `https://capsule-render.vercel.app/api?${toQuery(params, (v) =>
    encodeURIComponent(v).replace(/%3A/gi, ':').replace(/%2C/gi, ','),
  )}`;
}

/* ------------------------------------------------------------------ */
/* readme-typing-svg.demolab.com                                       */
/* ------------------------------------------------------------------ */

export const TYPING_FONTS = [
  'Fira Code',
  'JetBrains Mono',
  'Source Code Pro',
  'Roboto Mono',
  'IBM Plex Mono',
  'Space Mono',
  'Inter',
  'Poppins',
  'Montserrat',
];

/**
 * Encode one value the way readme-typing-svg expects it: percent-encoding
 * for everything special, spaces as "+". A literal "+" or ";" inside a
 * line is therefore sent as %2B / %3B and survives the round trip.
 */
export function encodeTypingValue(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, '+');
}

/**
 * Build a readme-typing-svg URL.
 *
 * @param {object} o
 * @param {string[]} o.lines   lines to type; empty lines are ignored
 * @param {string} [o.font]
 * @param {number} [o.weight]
 * @param {number} [o.size]    font size in px
 * @param {number} [o.duration] ms per line
 * @param {number} [o.pause]   ms between lines
 * @param {string} [o.color]   hex
 * @param {boolean}[o.center]
 * @param {number} [o.width]
 * @param {number} [o.height]
 */
export function typingSvgUrl(o = {}) {
  const lines = (o.lines || []).map((l) => String(l).trim()).filter(Boolean);
  if (lines.length === 0) return '';

  const params = [
    ['font', TYPING_FONTS.includes(o.font) ? o.font : 'Fira Code'],
    ['weight', clamp(o.weight, 100, 900, 600)],
    ['size', clamp(o.size, 10, 60, 22)],
    ['duration', clamp(o.duration, 500, 10000, 3000)],
    ['pause', clamp(o.pause, 0, 10000, 1000)],
    ['color', cleanHex(o.color, '00dca0').toUpperCase()],
    ['center', o.center === false ? 'false' : 'true'],
    ['vCenter', 'true'],
    ['width', clamp(o.width, 200, 1200, 600)],
    ['height', clamp(o.height, 30, 200, 50)],
  ];

  const query = params.map(([k, v]) => `${k}=${encodeTypingValue(v)}`).join('&');
  // Lines are separated by a raw ";" which must not be encoded.
  const linesParam = lines.map(encodeTypingValue).join(';');
  return `https://readme-typing-svg.demolab.com?${query}&lines=${linesParam}`;
}

/* ------------------------------------------------------------------ */
/* img.shields.io                                                      */
/* ------------------------------------------------------------------ */

export const BADGE_STYLES = ['for-the-badge', 'flat', 'flat-square', 'plastic', 'social'];

/**
 * Escape text for a shields.io static badge path segment.
 * Shields treats "-" as a separator and "_" as a space, so literal dashes
 * and underscores are doubled before percent-encoding.
 */
export function shieldsEscape(text) {
  return encodeURIComponent(String(text).replace(/-/g, '--').replace(/_/g, '__'));
}

/**
 * Build a static shields.io badge with a label only, e.g. "LinkedIn".
 *
 * @param {object} o
 * @param {string} o.label
 * @param {string} [o.color]      background hex
 * @param {string} [o.logo]       simple-icons slug
 * @param {string} [o.logoColor]  hex or named colour
 * @param {string} [o.style]
 */
export function shieldsBadgeUrl(o) {
  const label = shieldsEscape(o.label ?? '');
  const color = cleanHex(o.color, '555555');
  const params = {
    style: BADGE_STYLES.includes(o.style) ? o.style : 'for-the-badge',
    logo: o.logo || undefined,
    logoColor: o.logo ? o.logoColor || 'white' : undefined,
  };
  return `https://img.shields.io/badge/${label}-${color}?${toQuery(params)}`;
}

/* ------------------------------------------------------------------ */
/* skillicons.dev                                                      */
/* ------------------------------------------------------------------ */

/**
 * @param {string[]} ids   skillicons.dev icon ids
 * @param {object} [o]
 * @param {'dark'|'light'} [o.theme]
 * @param {number} [o.perLine]
 */
export function skillIconsUrl(ids, o = {}) {
  const list = [...new Set((ids || []).map((id) => String(id).trim().toLowerCase()).filter(Boolean))];
  if (list.length === 0) return '';
  const theme = o.theme === 'light' ? 'light' : 'dark';
  const perline = clamp(o.perLine, 1, 50, 12);
  // ids are [a-z0-9] so the comma list can stay unencoded.
  return `https://skillicons.dev/icons?i=${list.map(encodeURIComponent).join(',')}&theme=${theme}&perline=${perline}`;
}

/* ------------------------------------------------------------------ */
/* Stats cards                                                         */
/* ------------------------------------------------------------------ */

export const STATS_THEMES = [
  'default',
  'dark',
  'transparent',
  'radical',
  'tokyonight',
  'gruvbox',
  'dracula',
  'onedark',
  'cobalt',
  'synthwave',
  'highcontrast',
  'merko',
];

/** GitHub usernames: alphanumeric and single dashes, max 39 chars. */
export function cleanUsername(value) {
  return String(value ?? '')
    .trim()
    .replace(/^@/, '')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .slice(0, 39);
}

/** Normalise a self-hosted instance origin, defaulting to the public one. */
export function cleanOrigin(value, fallback) {
  const raw = String(value ?? '').trim();
  if (!raw) return fallback;
  let withScheme = raw;
  if (!/^https?:\/\//i.test(raw)) {
    // Refuse other schemes (javascript:, data:, a half-typed "https:" ...).
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^[^:/]+:\d+/.test(raw)) return fallback;
    withScheme = `https://${raw}`;
  }
  try {
    const url = new URL(withScheme);
    if (!url.hostname) return fallback;
    return `${url.protocol}//${url.host}${url.pathname.replace(/\/+$/, '')}`;
  } catch {
    return fallback;
  }
}

export const DEFAULT_STATS_ORIGIN = 'https://github-readme-stats.vercel.app';
export const DEFAULT_STREAK_ORIGIN = 'https://github-readme-streak-stats.herokuapp.com';

function themeOf(theme) {
  return STATS_THEMES.includes(theme) ? theme : 'default';
}

/** github-readme-stats profile card. */
export function statsCardUrl({ username, theme, hideBorder, origin } = {}) {
  const user = cleanUsername(username);
  if (!user) return '';
  const base = cleanOrigin(origin, DEFAULT_STATS_ORIGIN);
  return `${base}/api?${toQuery({
    username: user,
    show_icons: 'true',
    theme: themeOf(theme),
    hide_border: hideBorder ? 'true' : undefined,
    count_private: 'true',
  })}`;
}

/** github-readme-stats "most used languages" card. */
export function topLangsUrl({ username, theme, hideBorder, origin } = {}) {
  const user = cleanUsername(username);
  if (!user) return '';
  const base = cleanOrigin(origin, DEFAULT_STATS_ORIGIN);
  return `${base}/api/top-langs/?${toQuery({
    username: user,
    layout: 'compact',
    theme: themeOf(theme),
    hide_border: hideBorder ? 'true' : undefined,
  })}`;
}

/** github-readme-streak-stats card. */
export function streakCardUrl({ username, theme, hideBorder, origin } = {}) {
  const user = cleanUsername(username);
  if (!user) return '';
  const base = cleanOrigin(origin, DEFAULT_STREAK_ORIGIN);
  return `${base}/?${toQuery({
    user,
    theme: themeOf(theme),
    hide_border: hideBorder ? 'true' : undefined,
  })}`;
}

/** komarev.com profile views counter badge. */
export function profileViewsUrl({ username, color, style } = {}) {
  const user = cleanUsername(username);
  if (!user) return '';
  return `https://komarev.com/ghpvc/?${toQuery({
    username: user,
    label: 'Profile views',
    color: cleanHex(color, '00dca0'),
    style: BADGE_STYLES.includes(style) && style !== 'social' ? style : 'flat',
  })}`;
}
