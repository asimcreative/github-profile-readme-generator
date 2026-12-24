/**
 * A small Markdown to HTML renderer for the live preview.
 *
 * It understands the subset GitHub profile READMEs actually use:
 * headings, paragraphs, lists, tables, block quotes, fenced code,
 * horizontal rules, images, links, bold/italic/strike, inline code and
 * raw HTML blocks.
 *
 * Text is HTML-escaped before inline formatting is applied. Raw HTML
 * blocks are passed through unchanged, so the result MUST go through
 * sanitizeHtml() (see sanitize.js) before it touches the DOM.
 */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESC[ch]);
}

/** Allow http(s), mailto, in-page anchors and relative paths. */
export function isSafeLink(url) {
  const value = String(url ?? '').trim();
  if (!value) return false;
  // Strip characters browsers ignore so "java\nscript:" cannot sneak through.
  // eslint-disable-next-line no-control-regex
  const compact = value.replace(/[\u0000- \u007f-\u009f]/g, '').toLowerCase();
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(compact);
  if (!scheme) return true; // relative URL or #anchor
  return ['http', 'https', 'mailto'].includes(scheme[1]);
}

/* ------------------------------------------------------------------ */
/* Inline                                                              */
/* ------------------------------------------------------------------ */

/**
 * Render inline Markdown. Code spans and backslash escapes are swapped for
 * placeholders first so nothing inside them is treated as formatting.
 */
export function renderInline(text) {
  const stash = [];
  const keep = (html) => `\u0000${stash.push(html) - 1}\u0000`;

  let out = String(text ?? '');

  // Inline code: `code`
  out = out.replace(/`([^`\n]+)`/g, (_, code) => keep(`<code>${escapeHtml(code)}</code>`));
  // Backslash escapes: \* \_ \| \[ ...
  out = out.replace(/\\([\\`*_{}[\]()#+\-.!|~<>])/g, (_, ch) => keep(escapeHtml(ch)));

  out = escapeHtml(out);

  // Images: ![alt](src)
  out = out.replace(/!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+&quot;[^&]*&quot;)?\)/g, (m, alt, src) =>
    isSafeLink(src) ? keep(`<img src="${src}" alt="${alt}">`) : alt,
  );
  // Links: [text](href)
  out = out.replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+&quot;[^&]*&quot;)?\)/g, (m, label, href) =>
    isSafeLink(href) ? `<a href="${href}">${label}</a>` : label,
  );

  out = out
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_([^_\s][^_]*)_(?!\w)/g, '$1<em>$2</em>');

  // eslint-disable-next-line no-control-regex
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
}

/* ------------------------------------------------------------------ */
/* Blocks                                                              */
/* ------------------------------------------------------------------ */

const RE = {
  // A closing run of # only counts when a space comes before it, so "C#" keeps its #.
  heading: /^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/,
  hr: /^\s{0,3}([-*_])(\s*\1){2,}\s*$/,
  ul: /^\s{0,3}[-*+]\s+(.*)$/,
  ol: /^\s{0,3}\d{1,9}[.)]\s+(.*)$/,
  quote: /^\s{0,3}>\s?(.*)$/,
  fence: /^\s{0,3}(```|~~~)\s*([\w+-]*)\s*$/,
  html: /^\s{0,3}<\/?[a-zA-Z!]/,
  tableSep: /^(?=.*\|)\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/,
};

/** Split a table row on pipes that are not escaped. */
export function splitRow(line) {
  const trimmed = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  const cells = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === '\\' && trimmed[i + 1] === '|') {
      current += '\\|';
      i += 1;
    } else if (ch === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function alignOf(sepCell) {
  const c = sepCell.trim();
  if (c.startsWith(':') && c.endsWith(':')) return 'center';
  if (c.endsWith(':')) return 'right';
  if (c.startsWith(':')) return 'left';
  return '';
}

function isBlockStart(line, next) {
  return (
    RE.heading.test(line) ||
    RE.hr.test(line) ||
    RE.ul.test(line) ||
    RE.ol.test(line) ||
    RE.quote.test(line) ||
    RE.fence.test(line) ||
    RE.html.test(line) ||
    (line.includes('|') && next !== undefined && RE.tableSep.test(next))
  );
}

/**
 * Convert Markdown to (unsanitised) HTML.
 * @param {string} markdown
 * @returns {string}
 */
export function markdownToHtml(markdown) {
  const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // HTML comments are dropped, even when they span lines.
    if (/^\s*<!--/.test(line)) {
      while (i < lines.length && !lines[i].includes('-->')) i += 1;
      i += 1;
      continue;
    }

    const fence = RE.fence.exec(line);
    if (fence) {
      const body = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i += 1;
      const lang = fence[2] ? ` class="language-${escapeHtml(fence[2])}"` : '';
      out.push(`<pre><code${lang}>${escapeHtml(body.join('\n'))}</code></pre>`);
      continue;
    }

    if (RE.html.test(line)) {
      const block = [];
      while (i < lines.length && lines[i].trim()) block.push(lines[i++]);
      out.push(block.join('\n'));
      continue;
    }

    const h = RE.heading.exec(line);
    if (h) {
      const level = h[1].length;
      out.push(`<h${level}>${renderInline(h[2])}</h${level}>`);
      i += 1;
      continue;
    }

    if (RE.hr.test(line)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && RE.tableSep.test(lines[i + 1])) {
      const header = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map(alignOf);
      const attr = (col) => (aligns[col] ? ` align="${aligns[col]}"` : '');
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(splitRow(lines[i++]));
      const thead = header.map((c, col) => `<th${attr(col)}>${renderInline(c)}</th>`).join('');
      const tbody = rows
        .map((r) => `<tr>${header.map((_, col) => `<td${attr(col)}>${renderInline(r[col] ?? '')}</td>`).join('')}</tr>`)
        .join('');
      out.push(`<table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`);
      continue;
    }

    if (RE.ul.test(line) || RE.ol.test(line)) {
      const ordered = !RE.ul.test(line);
      const re = ordered ? RE.ol : RE.ul;
      const items = [];
      while (i < lines.length && re.test(lines[i])) {
        items.push(`<li>${renderInline(re.exec(lines[i])[1])}</li>`);
        i += 1;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    if (RE.quote.test(line)) {
      const body = [];
      while (i < lines.length && RE.quote.test(lines[i])) body.push(RE.quote.exec(lines[i++])[1]);
      out.push(`<blockquote>${markdownToHtml(body.join('\n'))}</blockquote>`);
      continue;
    }

    const para = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i], lines[i + 1])) {
      para.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${para.map(renderInline).join('\n')}</p>`);
  }

  return out.join('\n');
}
