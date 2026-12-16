/**
 * Static data the form offers: skill icons and social profiles.
 *
 * Skill ids are skillicons.dev icon ids. Only ids that ship with
 * skillicons.dev are listed, so every chip renders a real icon.
 */

/** @typedef {{ id: string, label: string, group: string }} Skill */

/** @type {Skill[]} */
export const SKILLS = [
  // Languages
  { id: 'html', label: 'HTML', group: 'Languages' },
  { id: 'css', label: 'CSS', group: 'Languages' },
  { id: 'js', label: 'JavaScript', group: 'Languages' },
  { id: 'ts', label: 'TypeScript', group: 'Languages' },
  { id: 'php', label: 'PHP', group: 'Languages' },
  { id: 'python', label: 'Python', group: 'Languages' },
  { id: 'java', label: 'Java', group: 'Languages' },
  { id: 'go', label: 'Go', group: 'Languages' },
  { id: 'rust', label: 'Rust', group: 'Languages' },
  { id: 'kotlin', label: 'Kotlin', group: 'Languages' },
  { id: 'swift', label: 'Swift', group: 'Languages' },
  { id: 'dart', label: 'Dart', group: 'Languages' },
  { id: 'sass', label: 'Sass', group: 'Languages' },

  // Frontend
  { id: 'react', label: 'React', group: 'Frontend' },
  { id: 'nextjs', label: 'Next.js', group: 'Frontend' },
  { id: 'vue', label: 'Vue', group: 'Frontend' },
  { id: 'tailwind', label: 'Tailwind CSS', group: 'Frontend' },
  { id: 'bootstrap', label: 'Bootstrap', group: 'Frontend' },
  { id: 'flutter', label: 'Flutter', group: 'Frontend' },

  // Backend & CMS
  { id: 'nodejs', label: 'Node.js', group: 'Backend' },
  { id: 'laravel', label: 'Laravel', group: 'Backend' },
  { id: 'django', label: 'Django', group: 'Backend' },
  { id: 'wordpress', label: 'WordPress', group: 'Backend' },

  // Data
  { id: 'mysql', label: 'MySQL', group: 'Databases' },
  { id: 'postgres', label: 'PostgreSQL', group: 'Databases' },
  { id: 'mongodb', label: 'MongoDB', group: 'Databases' },
  { id: 'redis', label: 'Redis', group: 'Databases' },

  // DevOps & cloud
  { id: 'docker', label: 'Docker', group: 'DevOps & Cloud' },
  { id: 'kubernetes', label: 'Kubernetes', group: 'DevOps & Cloud' },
  { id: 'nginx', label: 'Nginx', group: 'DevOps & Cloud' },
  { id: 'linux', label: 'Linux', group: 'DevOps & Cloud' },
  { id: 'aws', label: 'AWS', group: 'DevOps & Cloud' },
  { id: 'gcp', label: 'Google Cloud', group: 'DevOps & Cloud' },
  { id: 'azure', label: 'Azure', group: 'DevOps & Cloud' },
  { id: 'vercel', label: 'Vercel', group: 'DevOps & Cloud' },
  { id: 'githubactions', label: 'GitHub Actions', group: 'DevOps & Cloud' },

  // Tools
  { id: 'git', label: 'Git', group: 'Tools' },
  { id: 'github', label: 'GitHub', group: 'Tools' },
  { id: 'vscode', label: 'VS Code', group: 'Tools' },
  { id: 'figma', label: 'Figma', group: 'Tools' },
];

export const SKILL_IDS = new Set(SKILLS.map((s) => s.id));

export const SKILL_GROUPS = [...new Set(SKILLS.map((s) => s.group))];

/**
 * @typedef {object} Social
 * @property {string} id
 * @property {string} label        badge text
 * @property {string} color        badge background hex
 * @property {string} logo         simple-icons slug used by shields.io
 * @property {string} [logoColor]
 * @property {string} url          profile URL template, "{v}" is replaced
 * @property {string} placeholder  input hint
 * @property {boolean} [fullUrl]   the value is already a complete URL
 */

/** @type {Social[]} */
export const SOCIALS = [
  { id: 'github', label: 'GitHub', color: '181717', logo: 'github', url: 'https://github.com/{v}', placeholder: 'your-username' },
  { id: 'linkedin', label: 'LinkedIn', color: '0A66C2', logo: 'linkedin', url: 'https://www.linkedin.com/in/{v}', placeholder: 'your-profile' },
  { id: 'x', label: 'X', color: '000000', logo: 'x', url: 'https://x.com/{v}', placeholder: 'handle' },
  { id: 'website', label: 'Website', color: '00A67D', logo: 'googlechrome', url: '{v}', placeholder: 'https://example.com', fullUrl: true },
  { id: 'devto', label: 'dev.to', color: '0A0A0A', logo: 'devdotto', url: 'https://dev.to/{v}', placeholder: 'username' },
  { id: 'medium', label: 'Medium', color: '000000', logo: 'medium', url: 'https://medium.com/@{v}', placeholder: 'username' },
  { id: 'hashnode', label: 'Hashnode', color: '2962FF', logo: 'hashnode', url: 'https://hashnode.com/@{v}', placeholder: 'username' },
  { id: 'youtube', label: 'YouTube', color: 'FF0000', logo: 'youtube', url: 'https://www.youtube.com/@{v}', placeholder: 'channel' },
  { id: 'instagram', label: 'Instagram', color: 'E4405F', logo: 'instagram', url: 'https://www.instagram.com/{v}', placeholder: 'username' },
  { id: 'facebook', label: 'Facebook', color: '0866FF', logo: 'facebook', url: 'https://www.facebook.com/{v}', placeholder: 'username' },
  { id: 'stackoverflow', label: 'Stack Overflow', color: 'F58025', logo: 'stackoverflow', url: 'https://stackoverflow.com/users/{v}', placeholder: '1234567/your-name' },
  { id: 'leetcode', label: 'LeetCode', color: 'FFA116', logo: 'leetcode', logoColor: 'black', url: 'https://leetcode.com/u/{v}', placeholder: 'username' },
  { id: 'codepen', label: 'CodePen', color: '000000', logo: 'codepen', url: 'https://codepen.io/{v}', placeholder: 'username' },
  { id: 'kaggle', label: 'Kaggle', color: '20BEFF', logo: 'kaggle', url: 'https://www.kaggle.com/{v}', placeholder: 'username' },
  { id: 'dribbble', label: 'Dribbble', color: 'EA4C89', logo: 'dribbble', url: 'https://dribbble.com/{v}', placeholder: 'username' },
  { id: 'behance', label: 'Behance', color: '1769FF', logo: 'behance', url: 'https://www.behance.net/{v}', placeholder: 'username' },
  { id: 'discord', label: 'Discord', color: '5865F2', logo: 'discord', url: 'https://discord.gg/{v}', placeholder: 'invite-code' },
  { id: 'twitch', label: 'Twitch', color: '9146FF', logo: 'twitch', url: 'https://www.twitch.tv/{v}', placeholder: 'channel' },
  { id: 'reddit', label: 'Reddit', color: 'FF4500', logo: 'reddit', url: 'https://www.reddit.com/user/{v}', placeholder: 'username' },
  { id: 'upwork', label: 'Upwork', color: '14A800', logo: 'upwork', url: 'https://www.upwork.com/freelancers/{v}', placeholder: '~0123456789abcdef' },
  { id: 'fiverr', label: 'Fiverr', color: '1DBF73', logo: 'fiverr', url: 'https://www.fiverr.com/{v}', placeholder: 'username' },
  { id: 'buymeacoffee', label: 'Buy Me a Coffee', color: 'FFDD00', logo: 'buymeacoffee', logoColor: 'black', url: 'https://www.buymeacoffee.com/{v}', placeholder: 'username' },
];

export const SOCIAL_BY_ID = Object.fromEntries(SOCIALS.map((s) => [s.id, s]));

/**
 * Turn a social handle into a profile URL. Returns "" for anything that
 * cannot be made into a safe http(s) link.
 *
 * @param {Social} social
 * @param {string} value  handle, path or (for fullUrl socials) a URL
 */
export function socialProfileUrl(social, value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  if (social.fullUrl) {
    const withScheme = /^https?:\/\//i.test(raw) ? raw : /^[a-z][a-z0-9+.-]*:/i.test(raw) ? '' : `https://${raw}`;
    if (!withScheme) return '';
    try {
      const url = new URL(withScheme);
      return url.hostname ? url.href : '';
    } catch {
      return '';
    }
  }

  // Accept a pasted profile URL and keep just the handle part.
  const handle = raw
    .replace(/^https?:\/\/[^/]+\/(?:in\/|u\/|users\/|user\/|freelancers\/)?@?/i, '')
    .replace(/^@/, '')
    .replace(/\/+$/, '');
  if (!handle) return '';

  // Encode each path segment but keep the slashes (Stack Overflow ids use one).
  const encoded = handle
    .split('/')
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join('/');
  return social.url.replace('{v}', encoded);
}
