/**
 * Form state: defaults, presets and normalisation.
 *
 * Saved or shared state may come from an older version of the app, or be
 * hand-edited in a URL, so everything goes through normalizeState() which
 * copies only known keys, coerces types and fills gaps from the defaults.
 */

export const STATE_VERSION = 1;

/** @returns {object} a fresh copy of the default state */
export function defaultState() {
  return {
    v: STATE_VERSION,
    profile: {
      greeting: 'Hi there 👋, I’m',
      name: 'Your Name',
      title: 'Full-stack developer building fast, friendly web apps',
      username: 'your-username',
    },
    banner: {
      enabled: true,
      type: 'waving',
      color1: '#00dca0',
      color2: '#00a67d',
      height: 180,
      text: '',
      desc: '',
      fontColor: '#ffffff',
      fontSize: 48,
      animation: 'fadeIn',
    },
    typing: {
      enabled: true,
      lines: ['Full-stack developer', 'Open source enthusiast', 'Always learning something new'],
      font: 'Fira Code',
      size: 22,
      color: '#00dca0',
      width: 600,
      center: true,
    },
    socials: {
      github: '',
      linkedin: 'your-profile',
      x: '',
      website: 'https://example.com',
    },
    badgeStyle: 'for-the-badge',
    about: {
      text: 'I turn ideas into reliable, well-crafted software. I enjoy clean APIs, thoughtful UI and shipping things people actually use.',
      working: ['an open-source side project'],
      learning: ['Rust and system design'],
      askMe: ['JavaScript, PHP and web performance'],
      funFact: 'I debug better after a cup of tea.',
    },
    skills: {
      ids: ['js', 'ts', 'react', 'nextjs', 'nodejs', 'php', 'laravel', 'tailwind', 'mysql', 'docker', 'git', 'linux'],
      theme: 'dark',
      perLine: 12,
    },
    stats: {
      stats: true,
      streak: true,
      topLangs: false,
      views: false,
      theme: 'tokyonight',
      hideBorder: true,
      statsOrigin: '',
      streakOrigin: '',
    },
    projects: [
      { name: 'Project One', url: 'https://github.com/your-username/project-one', description: 'A short line about what it does and who it helps.', tech: 'Next.js, Tailwind' },
      { name: 'Project Two', url: 'https://github.com/your-username/project-two', description: 'Another project worth a look.', tech: 'Laravel, MySQL' },
    ],
    footer: {
      wave: true,
      credit: false,
    },
    headingEmoji: true,
  };
}

/* ------------------------------------------------------------------ */
/* Presets                                                             */
/* ------------------------------------------------------------------ */

/**
 * Presets are partial states merged over the defaults. Each one replaces
 * whole sections so switching between them gives a predictable result.
 */
export const PRESETS = {
  minimal: {
    label: 'Minimal',
    description: 'Name, a short bio and a few links. Quiet and readable.',
    state: {
      profile: { greeting: 'Hi, I’m', name: 'Your Name', title: 'Software engineer', username: 'your-username' },
      banner: { enabled: false },
      typing: { enabled: false },
      socials: { github: '', linkedin: 'your-profile', x: '', website: 'https://example.com' },
      badgeStyle: 'flat-square',
      about: {
        text: 'I write software for the web and care about simple, maintainable code.',
        working: [],
        learning: [],
        askMe: [],
        funFact: '',
      },
      skills: { ids: ['js', 'ts', 'react', 'nodejs', 'git'], theme: 'light', perLine: 12 },
      stats: { stats: false, streak: false, topLangs: false, views: false },
      projects: [],
      footer: { wave: false, credit: false },
      headingEmoji: false,
    },
  },
  developer: {
    label: 'Developer',
    description: 'Banner, typing intro, skill icons, stats cards and projects.',
    state: defaultState(),
  },
  agency: {
    label: 'Agency / Freelancer',
    description: 'Lead with services and client work, with hire-me links up front.',
    state: {
      profile: {
        greeting: 'Welcome to',
        name: 'Your Studio',
        title: 'Websites, web apps and e-commerce for growing businesses',
        username: 'your-username',
      },
      banner: {
        enabled: true,
        type: 'rect',
        color1: '#030807',
        color2: '#00a67d',
        height: 160,
        text: 'Your Studio',
        desc: 'Design · Development · Support',
        fontColor: '#ffffff',
        fontSize: 52,
        animation: 'fadeIn',
      },
      typing: {
        enabled: true,
        lines: ['Custom web applications', 'Shopify and WooCommerce stores', 'Ongoing care and maintenance'],
        font: 'Poppins',
        size: 22,
        color: '#00a67d',
        width: 620,
        center: true,
      },
      socials: { website: 'https://example.com', linkedin: 'your-company', upwork: '', fiverr: '', github: '' },
      badgeStyle: 'for-the-badge',
      about: {
        text: 'We are a small, senior team that plans, builds and looks after websites and web apps. Clear quotes, weekly updates and code you own.',
        working: ['a booking platform for a clinic group', 'a headless storefront migration'],
        learning: [],
        askMe: ['a free project estimate'],
        funFact: '',
      },
      skills: {
        ids: ['html', 'css', 'js', 'react', 'nextjs', 'php', 'laravel', 'wordpress', 'tailwind', 'mysql', 'aws', 'figma'],
        theme: 'dark',
        perLine: 12,
      },
      stats: { stats: false, streak: false, topLangs: false, views: true },
      projects: [
        { name: 'Client storefront', url: 'https://example.com', description: 'Headless e-commerce build with a 40% faster checkout.', tech: 'Next.js, Shopify' },
        { name: 'Clinic booking app', url: 'https://example.com', description: 'Online appointments, reminders and an admin panel.', tech: 'Laravel, Vue' },
        { name: 'Company website', url: 'https://example.com', description: 'Multilingual marketing site with a CMS.', tech: 'WordPress' },
      ],
      footer: { wave: true, credit: false },
      headingEmoji: true,
    },
  },
};

/** Build the full state for a preset id. Unknown ids give the defaults. */
export function presetState(id) {
  const preset = PRESETS[id];
  if (!preset) return defaultState();
  const base = defaultState();
  const merged = { ...base };
  for (const [key, value] of Object.entries(structuredClone(preset.state))) {
    if (value && typeof value === 'object' && !Array.isArray(value) && base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      // Social links are replaced wholesale so a preset never inherits stray handles.
      merged[key] = key === 'socials' ? { ...value } : { ...base[key], ...value };
    } else {
      merged[key] = value;
    }
  }
  return normalizeState(merged);
}

/* ------------------------------------------------------------------ */
/* Normalisation                                                       */
/* ------------------------------------------------------------------ */

const MAX_TEXT = 2000;
const MAX_LIST = 20;
/** Skill icons get their own, higher limit: the catalogue alone has more than MAX_LIST. */
const MAX_SKILLS = 200;
const MAX_PROJECTS = 12;

function str(value, fallback = '', max = 300) {
  if (value === undefined || value === null) return fallback;
  return String(value).slice(0, max);
}

function bool(value, fallback) {
  return typeof value === 'boolean' ? value : fallback;
}

function num(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function list(value, fallback, max = MAX_LIST) {
  if (value === undefined || value === null) return fallback;
  const arr = Array.isArray(value) ? value : String(value).split(/\r?\n/);
  return arr.map((v) => str(v, '', 200)).slice(0, max);
}

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

/**
 * Return a well-formed state object built from untrusted input.
 * @param {unknown} input
 */
export function normalizeState(input) {
  const d = defaultState();
  const s = input && typeof input === 'object' ? /** @type {any} */ (input) : {};
  const sec = (key) => (s[key] && typeof s[key] === 'object' && !Array.isArray(s[key]) ? s[key] : {});

  const profile = sec('profile');
  const banner = sec('banner');
  const typing = sec('typing');
  const about = sec('about');
  const skills = sec('skills');
  const stats = sec('stats');
  const footer = sec('footer');
  const socialsIn = sec('socials');

  const socials = {};
  for (const [key, value] of Object.entries(socialsIn)) {
    if (/^[a-z0-9]{1,20}$/.test(key)) socials[key] = str(value, '', 200);
  }

  const projectsIn = Array.isArray(s.projects) ? s.projects : d.projects;
  const projects = projectsIn.slice(0, MAX_PROJECTS).map((p) => {
    const o = p && typeof p === 'object' ? p : {};
    return {
      name: str(o.name, '', 80),
      url: str(o.url, '', 300),
      description: str(o.description, '', 240),
      tech: str(o.tech, '', 120),
    };
  });

  return {
    v: STATE_VERSION,
    profile: {
      greeting: str(profile.greeting, d.profile.greeting, 80),
      name: str(profile.name, d.profile.name, 80),
      title: str(profile.title, d.profile.title, 160),
      username: str(profile.username, d.profile.username, 39),
    },
    banner: {
      enabled: bool(banner.enabled, d.banner.enabled),
      type: str(banner.type, d.banner.type, 20),
      color1: str(banner.color1, d.banner.color1, 9),
      color2: str(banner.color2, d.banner.color2, 9),
      height: num(banner.height, d.banner.height),
      text: str(banner.text, d.banner.text, 60),
      desc: str(banner.desc, d.banner.desc, 80),
      fontColor: str(banner.fontColor, d.banner.fontColor, 9),
      fontSize: num(banner.fontSize, d.banner.fontSize),
      animation: str(banner.animation, d.banner.animation, 20),
    },
    typing: {
      enabled: bool(typing.enabled, d.typing.enabled),
      lines: list(typing.lines, d.typing.lines),
      font: str(typing.font, d.typing.font, 40),
      size: num(typing.size, d.typing.size),
      color: str(typing.color, d.typing.color, 9),
      width: num(typing.width, d.typing.width),
      center: bool(typing.center, d.typing.center),
    },
    socials: s.socials && typeof s.socials === 'object' ? socials : d.socials,
    badgeStyle: pick(s.badgeStyle, ['for-the-badge', 'flat', 'flat-square', 'plastic', 'social'], d.badgeStyle),
    about: {
      text: str(about.text, d.about.text, MAX_TEXT),
      working: list(about.working, d.about.working),
      learning: list(about.learning, d.about.learning),
      askMe: list(about.askMe, d.about.askMe),
      funFact: str(about.funFact, d.about.funFact, 200),
    },
    skills: {
      ids: list(skills.ids, d.skills.ids, MAX_SKILLS).filter((id) => /^[a-z0-9]{1,24}$/.test(id)),
      theme: pick(skills.theme, ['dark', 'light'], d.skills.theme),
      perLine: num(skills.perLine, d.skills.perLine),
    },
    stats: {
      stats: bool(stats.stats, d.stats.stats),
      streak: bool(stats.streak, d.stats.streak),
      topLangs: bool(stats.topLangs, d.stats.topLangs),
      views: bool(stats.views, d.stats.views),
      theme: str(stats.theme, d.stats.theme, 30),
      hideBorder: bool(stats.hideBorder, d.stats.hideBorder),
      statsOrigin: str(stats.statsOrigin, d.stats.statsOrigin, 200),
      streakOrigin: str(stats.streakOrigin, d.stats.streakOrigin, 200),
    },
    projects,
    footer: {
      wave: bool(footer.wave, d.footer.wave),
      credit: bool(footer.credit, d.footer.credit),
    },
    headingEmoji: bool(s.headingEmoji, d.headingEmoji),
  };
}

/* ------------------------------------------------------------------ */
/* Path helpers used by the form binding                               */
/* ------------------------------------------------------------------ */

/** Read a dotted path such as "banner.color1". */
export function getPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

/** Return a copy of obj with the dotted path set to value. */
export function setPath(obj, path, value) {
  const keys = path.split('.');
  if (keys.some((k) => k === '__proto__' || k === 'constructor' || k === 'prototype')) return obj;
  const copy = structuredClone(obj);
  let cursor = copy;
  keys.slice(0, -1).forEach((key) => {
    if (cursor[key] == null || typeof cursor[key] !== 'object') cursor[key] = {};
    cursor = cursor[key];
  });
  cursor[keys.at(-1)] = value;
  return copy;
}
