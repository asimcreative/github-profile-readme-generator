/**
 * Static data the form offers: skill icons and social profiles.
 *
 * Skill ids are skillicons.dev icon ids. Every id below was checked
 * against skillicons.dev (unknown ids render as an empty image there),
 * so each chip shows a real icon.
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
  { id: 'c', label: 'C', group: 'Languages' },
  { id: 'cpp', label: 'C++', group: 'Languages' },
  { id: 'cs', label: 'C#', group: 'Languages' },
  { id: 'ruby', label: 'Ruby', group: 'Languages' },
  { id: 'bash', label: 'Bash', group: 'Languages' },
  { id: 'powershell', label: 'PowerShell', group: 'Languages' },

  // Frontend
  { id: 'react', label: 'React', group: 'Frontend' },
  { id: 'nextjs', label: 'Next.js', group: 'Frontend' },
  { id: 'vue', label: 'Vue', group: 'Frontend' },
  { id: 'tailwind', label: 'Tailwind CSS', group: 'Frontend' },
  { id: 'bootstrap', label: 'Bootstrap', group: 'Frontend' },
  { id: 'flutter', label: 'Flutter', group: 'Frontend' },
  { id: 'angular', label: 'Angular', group: 'Frontend' },
  { id: 'svelte', label: 'Svelte', group: 'Frontend' },
  { id: 'vite', label: 'Vite', group: 'Frontend' },
  { id: 'redux', label: 'Redux', group: 'Frontend' },
  { id: 'threejs', label: 'Three.js', group: 'Frontend' },

  // Backend & CMS
  { id: 'nodejs', label: 'Node.js', group: 'Backend' },
  { id: 'laravel', label: 'Laravel', group: 'Backend' },
  { id: 'django', label: 'Django', group: 'Backend' },
  { id: 'wordpress', label: 'WordPress', group: 'Backend' },
  { id: 'express', label: 'Express', group: 'Backend' },
  { id: 'fastapi', label: 'FastAPI', group: 'Backend' },
  { id: 'flask', label: 'Flask', group: 'Backend' },
  { id: 'spring', label: 'Spring', group: 'Backend' },
  { id: 'dotnet', label: '.NET', group: 'Backend' },
  { id: 'rails', label: 'Rails', group: 'Backend' },
  { id: 'graphql', label: 'GraphQL', group: 'Backend' },
  { id: 'prisma', label: 'Prisma', group: 'Backend' },

  // Data
  { id: 'mysql', label: 'MySQL', group: 'Databases' },
  { id: 'postgres', label: 'PostgreSQL', group: 'Databases' },
  { id: 'mongodb', label: 'MongoDB', group: 'Databases' },
  { id: 'redis', label: 'Redis', group: 'Databases' },
  { id: 'sqlite', label: 'SQLite', group: 'Databases' },
  { id: 'firebase', label: 'Firebase', group: 'Databases' },
  { id: 'supabase', label: 'Supabase', group: 'Databases' },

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
  { id: 'netlify', label: 'Netlify', group: 'DevOps & Cloud' },
  { id: 'cloudflare', label: 'Cloudflare', group: 'DevOps & Cloud' },
  { id: 'heroku', label: 'Heroku', group: 'DevOps & Cloud' },
  { id: 'jenkins', label: 'Jenkins', group: 'DevOps & Cloud' },
  { id: 'ansible', label: 'Ansible', group: 'DevOps & Cloud' },
  { id: 'terraform', label: 'Terraform', group: 'DevOps & Cloud' },

  // Tools
  { id: 'git', label: 'Git', group: 'Tools' },
  { id: 'github', label: 'GitHub', group: 'Tools' },
  { id: 'vscode', label: 'VS Code', group: 'Tools' },
  { id: 'figma', label: 'Figma', group: 'Tools' },
  { id: 'npm', label: 'npm', group: 'Tools' },
  { id: 'pnpm', label: 'pnpm', group: 'Tools' },
  { id: 'bun', label: 'Bun', group: 'Tools' },
  { id: 'deno', label: 'Deno', group: 'Tools' },
  { id: 'jest', label: 'Jest', group: 'Tools' },
  { id: 'cypress', label: 'Cypress', group: 'Tools' },
  { id: 'postman', label: 'Postman', group: 'Tools' },
];

export const SKILL_IDS = new Set(SKILLS.map((s) => s.id));

/**
 * shields.io gets its logos from Simple Icons, which no longer ships a few
 * brands. For those we pass a small white SVG glyph as a data URI instead.
 */
export function svgLogo(svg) {
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

const LINKEDIN_LOGO = svgLogo(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fff" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.33-.02-3.05-1.86-3.05-1.86 0-2.14 1.45-2.14 2.95V21H9z"/></svg>',
);

const CODEPEN_LOGO = svgLogo(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M12 2 22 8.5v7L12 22 2 15.5v-7Z"/><path d="M12 22v-6.5M22 8.5l-10 7-10-7M2 15.5l10-7 10 7M12 2v6.5"/></svg>',
);

export const SKILL_GROUPS = [...new Set(SKILLS.map((s) => s.group))];

/**
 * @typedef {object} Social
 * @property {string} id
 * @property {string} label        badge text
 * @property {string} color        badge background hex
 * @property {string} logo         simple-icons slug used by shields.io, or a data URI
 * @property {string} [logoColor]
 * @property {string} url          profile URL template, "{v}" is replaced
 * @property {string} placeholder  input hint
 * @property {boolean} [fullUrl]   the value is already a complete URL
 */

/** @type {Social[]} */
export const SOCIALS = [
  { id: 'github', label: 'GitHub', color: '181717', logo: 'github', url: 'https://github.com/{v}', placeholder: 'your-username' },
  { id: 'linkedin', label: 'LinkedIn', color: '0A66C2', logo: LINKEDIN_LOGO, url: 'https://www.linkedin.com/in/{v}', placeholder: 'your-profile' },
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
  { id: 'codepen', label: 'CodePen', color: '000000', logo: CODEPEN_LOGO, url: 'https://codepen.io/{v}', placeholder: 'username' },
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
 * A link copied from the address bar of the site itself, cleaned up: tracking
 * parameters go, the path stays, so company pages and channel ids keep working.
 * Returns "" when the value is not a link to that site.
 */
function pastedProfileUrl(social, raw) {
  const site = new URL(social.url.replace('{v}', ''));
  const bareHost = (host) => host.toLowerCase().replace(/^(?:www|m)\./, '');
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return '';
  }
  const path = url.pathname.replace(/\/+$/, '');
  if (bareHost(url.host) !== bareHost(site.host) || !path) return '';
  // Facebook profiles without a user name are the one case where the query is the address.
  const id = path === '/profile.php' ? url.searchParams.get('id') : '';
  return `${site.origin}${path}${id ? `?id=${encodeURIComponent(id)}` : ''}`;
}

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

  const pasted = pastedProfileUrl(social, raw);
  if (pasted) return pasted;

  // A link to another host (twitter.com for X): keep just the handle part.
  const handle = raw
    .replace(/^(https?:\/\/[^?#]*)[?#].*$/i, '$1')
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
