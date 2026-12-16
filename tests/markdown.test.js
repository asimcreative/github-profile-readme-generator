import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReadme,
  escapeHtml,
  escapeTableCell,
  escapeLinkText,
  safeHref,
  toLines,
  introSection,
  badgesSection,
  aboutSection,
  skillsSection,
  statsSection,
  projectsSection,
  footerSection,
  bannerSection,
  typingSection,
} from '../js/lib/markdown.js';

test('escape helpers', () => {
  assert.equal(escapeHtml('<b>"Tom" & \'Jerry\'</b>'), '&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;');
  assert.equal(escapeTableCell('a | b\nc'), 'a \\| b c');
  assert.equal(escapeLinkText('[draft] app'), '\\[draft\\] app');
  assert.deepEqual(toLines('  one\n\n two \r\nthree'), ['one', 'two', 'three']);
  assert.deepEqual(toLines(['a', ' ', 'b ']), ['a', 'b']);
});

test('safeHref only lets http(s) through', () => {
  assert.equal(safeHref('example.com/x'), 'https://example.com/x');
  assert.equal(safeHref('http://example.com'), 'http://example.com/');
  assert.equal(safeHref('javascript:alert(1)'), '');
  assert.equal(safeHref('data:text/html,hi'), '');
  assert.equal(safeHref(''), '');
});

test('empty state produces an empty README', () => {
  assert.equal(buildReadme({}), '');
  assert.equal(buildReadme(undefined), '');
});

test('intro escapes HTML in name and title', () => {
  const out = introSection({ profile: { greeting: 'Hi, I am', name: '<script>x</script>', title: 'Dev & Designer' } });
  assert.equal(
    out,
    '<h1 align="center">Hi, I am &lt;script&gt;x&lt;/script&gt;</h1>\n<h3 align="center">Dev &amp; Designer</h3>',
  );
});

test('banner and typing are skipped when disabled', () => {
  assert.equal(bannerSection({ banner: { enabled: false } }), '');
  assert.equal(typingSection({ typing: { enabled: true, lines: '' } }), '');
  assert.match(bannerSection({ banner: { enabled: true, color1: '#111111' } }), /capsule-render\.vercel\.app/);
});

test('typing section escapes the ampersands of the URL inside the attribute', () => {
  const out = typingSection({ typing: { enabled: true, lines: 'Hello\nWorld' } });
  assert.match(out, /readme-typing-svg\.demolab\.com\?font=Fira\+Code&amp;weight=600/);
  assert.match(out, /lines=Hello;World"/);
});

test('badges follow catalogue order and skip empty or unsafe values', () => {
  const out = badgesSection({
    socials: { x: '@handle', github: 'octocat', website: 'javascript:alert(1)', linkedin: '' },
    badgeStyle: 'flat',
  });
  const lines = out.split('\n');
  assert.equal(lines[0], '<p align="center">');
  assert.match(lines[1], /href="https:\/\/github\.com\/octocat"/);
  assert.match(lines[2], /href="https:\/\/x\.com\/handle"/);
  assert.equal(lines.length, 4);
  assert.match(out, /style=flat&amp;logo=github/);
});

test('profile views badge needs a username', () => {
  assert.equal(badgesSection({ stats: { views: true }, profile: {} }), '');
  assert.match(badgesSection({ stats: { views: true }, profile: { username: 'octocat' } }), /komarev\.com/);
});

test('about section builds emoji bullets and can drop emoji', () => {
  const state = {
    about: { text: 'I build things.', working: 'Project A\nProject B', learning: ['Rust'], askMe: '', funFact: 'I like tea' },
  };
  assert.equal(
    aboutSection(state),
    [
      '## 🧑‍💻 About me',
      '',
      'I build things.',
      '',
      '- 🔭 Currently working on Project A',
      '- 🔭 Currently working on Project B',
      '- 🌱 Currently learning Rust',
      '- ⚡ Fun fact: I like tea',
    ].join('\n'),
  );
  assert.match(aboutSection({ ...state, headingEmoji: false }), /^## About me\n/);
  assert.equal(aboutSection({ about: {} }), '');
});

test('skills section ignores unknown ids', () => {
  const out = skillsSection({ skills: { ids: ['js', 'not-a-skill', 'react'], theme: 'dark', perLine: 10 } });
  assert.match(out, /icons\?i=js,react&amp;theme=dark&amp;perline=10/);
  assert.equal(skillsSection({ skills: { ids: ['nope'] } }), '');
});

test('stats section renders only enabled cards', () => {
  const state = { profile: { username: 'octocat' }, stats: { stats: true, streak: true, topLangs: false, theme: 'dark' } };
  const out = statsSection(state);
  assert.match(out, /github-readme-stats\.vercel\.app\/api\?username=octocat/);
  assert.match(out, /github-readme-streak-stats\.herokuapp\.com/);
  assert.ok(!out.includes('top-langs'));
  assert.equal(statsSection({ profile: {}, stats: { stats: true } }), '');
});

test('projects table escapes cells and validates links', () => {
  const out = projectsSection({
    projects: [
      { name: 'Shop | API', url: 'github.com/me/shop', description: 'REST API\nfor shops', tech: 'Laravel' },
      { name: 'Bad link', url: 'javascript:alert(1)', description: '', tech: '' },
      { name: '', url: 'https://ignored.dev' },
    ],
  });
  assert.equal(
    out,
    [
      '## 🚀 Featured projects',
      '',
      '| Project | Description | Tech |',
      '| --- | --- | --- |',
      '| [Shop \\| API](https://github.com/me/shop) | REST API for shops | Laravel |',
      '| **Bad link** | - | - |',
    ].join('\n'),
  );
});

test('footer wave reuses banner colours and can add a credit line', () => {
  const out = footerSection({ banner: { color1: '#123456', color2: '#abcdef' }, footer: { wave: true, credit: true } });
  assert.match(out, /color=0:123456,100:abcdef/);
  assert.match(out, /section=footer/);
  assert.match(out, /Made with <a href=/);
  assert.equal(footerSection({ footer: {} }), '');
});

test('buildReadme joins sections with blank lines and ends with a newline', () => {
  const out = buildReadme({
    profile: { name: 'Your Name', title: 'Developer' },
    about: { text: 'Hello.' },
  });
  assert.equal(
    out,
    '<h1 align="center">Your Name</h1>\n<h3 align="center">Developer</h3>\n\n## 🧑‍💻 About me\n\nHello.\n',
  );
});
