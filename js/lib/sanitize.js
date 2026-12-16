/**
 * Allow-list HTML sanitiser for the preview pane.
 *
 * The HTML string is parsed with DOMParser (which never runs scripts or
 * loads resources), then copied node by node into a fresh fragment.
 * Only known-safe tags and attributes survive; everything else is
 * unwrapped (keeping its text) or dropped with its children.
 */

import { isSafeLink } from './render.js';

export const ALLOWED_TAGS = new Set([
  'a', 'b', 'blockquote', 'br', 'code', 'dd', 'del', 'details', 'div', 'dl', 'dt',
  'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'kbd', 'li', 'ol',
  'p', 'picture', 'pre', 's', 'source', 'span', 'strong', 'sub', 'summary', 'sup',
  'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul',
]);

/** Tags removed together with everything inside them. */
export const DROPPED_TAGS = new Set([
  'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet',
  'template', 'noscript', 'svg', 'math', 'form', 'input', 'button', 'select',
  'textarea', 'link', 'meta', 'base', 'title', 'head',
]);

export const ALLOWED_ATTRS = {
  '*': ['align', 'title'],
  a: ['href', 'name'],
  img: ['src', 'alt', 'width', 'height'],
  source: ['srcset', 'media', 'type'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan'],
  details: ['open'],
  ol: ['start'],
};

const URL_ATTRS = new Set(['href', 'src']);
const ALIGN_VALUES = new Set(['left', 'center', 'right', 'justify']);

/**
 * Decide whether one attribute may be copied, and with which value.
 * Exported for unit tests; returns the cleaned value or null.
 */
export function cleanAttribute(tag, name, value) {
  const attr = name.toLowerCase();
  const allowed = [...(ALLOWED_ATTRS['*'] || []), ...(ALLOWED_ATTRS[tag] || [])];
  if (!allowed.includes(attr)) return null;

  const v = String(value ?? '');
  if (URL_ATTRS.has(attr)) return isSafeLink(v) ? v.trim() : null;
  if (attr === 'srcset') {
    const ok = v.split(',').every((part) => isSafeLink(part.trim().split(/\s+/)[0]));
    return ok ? v : null;
  }
  if (attr === 'align') return ALIGN_VALUES.has(v.toLowerCase()) ? v.toLowerCase() : null;
  if (['width', 'height', 'colspan', 'rowspan', 'start'].includes(attr)) {
    return /^\d{1,4}%?$/.test(v.trim()) ? v.trim() : null;
  }
  return v;
}

function copyNode(node, doc, parent) {
  if (node.nodeType === 3) {
    parent.appendChild(doc.createTextNode(node.nodeValue));
    return;
  }
  if (node.nodeType !== 1) return; // comments, processing instructions...

  const tag = node.nodeName.toLowerCase();
  if (DROPPED_TAGS.has(tag)) return;

  if (!ALLOWED_TAGS.has(tag)) {
    for (const child of node.childNodes) copyNode(child, doc, parent);
    return;
  }

  const el = doc.createElement(tag);
  for (const { name, value } of [...node.attributes]) {
    const clean = cleanAttribute(tag, name, value);
    if (clean !== null) el.setAttribute(name.toLowerCase(), clean);
  }

  if (tag === 'a' && el.hasAttribute('href') && !el.getAttribute('href').startsWith('#')) {
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer nofollow');
  }
  if (tag === 'img') {
    el.setAttribute('loading', 'lazy');
    el.setAttribute('decoding', 'async');
    el.setAttribute('referrerpolicy', 'no-referrer');
  }

  for (const child of node.childNodes) copyNode(child, doc, el);
  parent.appendChild(el);
}

/**
 * Sanitise an HTML string into a DocumentFragment that is safe to insert.
 * @param {string} html
 * @param {Document} [doc]  target document (defaults to the global one)
 * @returns {DocumentFragment}
 */
export function sanitizeHtml(html, doc = globalThis.document) {
  const parsed = new DOMParser().parseFromString(`<!doctype html><body>${html}`, 'text/html');
  const fragment = doc.createDocumentFragment();
  for (const child of parsed.body.childNodes) copyNode(child, doc, fragment);
  return fragment;
}
