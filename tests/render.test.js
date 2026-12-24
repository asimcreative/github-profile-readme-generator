import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markdownToHtml, renderInline, isSafeLink, splitRow } from '../js/lib/render.js';
import { cleanAttribute } from '../js/lib/sanitize.js';
import { buildReadme } from '../js/lib/markdown.js';

test('isSafeLink allows web links and blocks script schemes', () => {
  assert.ok(isSafeLink('https://example.com'));
  assert.ok(isSafeLink('http://example.com'));
  assert.ok(isSafeLink('#top'));
  assert.ok(isSafeLink('docs/readme.md'));
  assert.ok(isSafeLink('mailto:someone@example.com'));
  assert.ok(!isSafeLink('javascript:alert(1)'));
  assert.ok(!isSafeLink('JaVaScRiPt:alert(1)'));
  assert.ok(!isSafeLink(' java\nscript:alert(1)'));
  assert.ok(!isSafeLink('data:text/html;base64,xx'));
  assert.ok(!isSafeLink('vbscript:msgbox'));
  assert.ok(!isSafeLink(''));
});

test('renderInline escapes HTML before formatting', () => {
  assert.equal(renderInline('<b>hi</b>'), '&lt;b&gt;hi&lt;/b&gt;');
  assert.equal(renderInline('**bold** and *em* and ~~gone~~'), '<strong>bold</strong> and <em>em</em> and <del>gone</del>');
  assert.equal(renderInline('use `<div>` here'), 'use <code>&lt;div&gt;</code> here');
  assert.equal(renderInline('snake_case_name stays'), 'snake_case_name stays');
  assert.equal(renderInline('2 * 3 * 4'), '2 * 3 * 4');
});

test('renderInline renders links and images, dropping unsafe ones', () => {
  assert.equal(renderInline('[site](https://example.com)'), '<a href="https://example.com">site</a>');
  assert.equal(renderInline('![logo](https://x.dev/a.png)'), '<img src="https://x.dev/a.png" alt="logo">');
  assert.equal(renderInline('[click](javascript:alert(1))'), 'click');
  assert.equal(renderInline('[a "quote"](https://x.dev)'), '<a href="https://x.dev">a &quot;quote&quot;</a>');
});

test('renderInline honours backslash escapes', () => {
  assert.equal(renderInline('\\*not em\\*'), '*not em*');
  assert.equal(renderInline('\\[not a link\\](x)'), '[not a link](x)');
});

test('splitRow respects escaped pipes', () => {
  assert.deepEqual(splitRow('| a | b \\| c | d |'), ['a', 'b \\| c', 'd']);
  assert.deepEqual(splitRow('a|b'), ['a', 'b']);
});

test('a heading keeps a trailing # that is part of a word, and drops a closing run after a space', () => {
  assert.equal(markdownToHtml('## I code in C#'), '<h2>I code in C#</h2>');
  assert.equal(markdownToHtml('# F#'), '<h1>F#</h1>');
  assert.equal(markdownToHtml('## Title ##'), '<h2>Title</h2>');
  assert.equal(markdownToHtml('### Title   ###   '), '<h3>Title</h3>');
});

test('markdownToHtml renders headings, lists, rules and paragraphs', () => {
  const html = markdownToHtml('# Title\n\nSome *text*\ncontinues\n\n- one\n- two\n\n1. first\n2. second\n\n---');
  assert.equal(
    html,
    [
      '<h1>Title</h1>',
      '<p>Some <em>text</em>\ncontinues</p>',
      '<ul><li>one</li><li>two</li></ul>',
      '<ol><li>first</li><li>second</li></ol>',
      '<hr>',
    ].join('\n'),
  );
});

test('markdownToHtml renders tables with alignment and escaped cells', () => {
  const html = markdownToHtml('| A | B |\n| :-- | :-: |\n| [x](https://x.dev) | 1 \\| 2 |');
  assert.equal(
    html,
    '<table><thead><tr><th align="left">A</th><th align="center">B</th></tr></thead>' +
      '<tbody><tr><td align="left"><a href="https://x.dev">x</a></td><td align="center">1 | 2</td></tr></tbody></table>',
  );
});

test('markdownToHtml passes HTML blocks through and drops comments', () => {
  const html = markdownToHtml('<!-- hidden\nstill hidden -->\n<p align="center">\n  <img src="a.png" />\n</p>\n\ntext');
  assert.equal(html, '<p align="center">\n  <img src="a.png" />\n</p>\n<p>text</p>');
});

test('markdownToHtml escapes fenced code', () => {
  assert.equal(markdownToHtml('```js\nconst a = "<b>";\n```'), '<pre><code class="language-js">const a = &quot;&lt;b&gt;&quot;;</code></pre>');
});

test('markdownToHtml renders block quotes recursively', () => {
  assert.equal(markdownToHtml('> **note**\n> more'), '<blockquote><p><strong>note</strong>\nmore</p></blockquote>');
});

test('cleanAttribute keeps safe attributes only', () => {
  assert.equal(cleanAttribute('img', 'src', 'https://x.dev/a.png'), 'https://x.dev/a.png');
  assert.equal(cleanAttribute('img', 'src', 'javascript:alert(1)'), null);
  assert.equal(cleanAttribute('img', 'onerror', 'alert(1)'), null);
  assert.equal(cleanAttribute('a', 'href', 'https://x.dev'), 'https://x.dev');
  assert.equal(cleanAttribute('p', 'align', 'CENTER'), 'center');
  assert.equal(cleanAttribute('p', 'align', 'expression(x)'), null);
  assert.equal(cleanAttribute('img', 'width', '100%'), '100%');
  assert.equal(cleanAttribute('img', 'width', '100px;background:url(x)'), null);
  assert.equal(cleanAttribute('div', 'style', 'color:red'), null);
  assert.equal(cleanAttribute('source', 'srcset', 'https://a.dev/1.png 1x, https://a.dev/2.png 2x'), 'https://a.dev/1.png 1x, https://a.dev/2.png 2x');
  assert.equal(cleanAttribute('source', 'srcset', 'javascript:x 1x'), null);
});

test('a full README from the builder renders without leaking raw user HTML', () => {
  const md = buildReadme({
    profile: { name: '<img src=x onerror=alert(1)>', title: 'Dev' },
    about: { text: 'Hello **world**', working: 'a [link](https://x.dev)' },
    projects: [{ name: 'P', url: 'https://x.dev', description: '<script>bad()</script>', tech: 'JS' }],
  });
  const html = markdownToHtml(md);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(html.includes('&lt;script&gt;bad()&lt;/script&gt;'));
  assert.ok(html.includes('<strong>world</strong>'));
  assert.ok(html.includes('<a href="https://x.dev">link</a>'));
});
