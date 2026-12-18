/**
 * Persisting and sharing state.
 *
 * Share links put the state in the URL hash, so nothing is ever sent to a
 * server. The JSON is deflate-compressed when the browser supports
 * CompressionStream (every current browser does) and base64url-encoded.
 *
 *   #c=<base64url(deflate-raw(json))>   compressed
 *   #j=<base64url(json)>                plain fallback
 */

import { normalizeState } from './state.js';

export const STORAGE_KEY = 'gprg:state:v1';
export const THEME_KEY = 'gprg:theme';

/* ------------------------------------------------------------------ */
/* base64url                                                           */
/* ------------------------------------------------------------------ */

export function bytesToBase64Url(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlToBytes(text) {
  const b64 = String(text).replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/* ------------------------------------------------------------------ */
/* Compression                                                         */
/* ------------------------------------------------------------------ */

const canCompress = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';

async function pipeThrough(bytes, stream) {
  const response = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Encode state into a URL hash value (without the leading "#").
 * @param {object} state
 * @returns {Promise<string>}
 */
export async function encodeState(state) {
  const json = new TextEncoder().encode(JSON.stringify(state));
  if (canCompress()) {
    const deflated = await pipeThrough(json, new CompressionStream('deflate-raw'));
    return `c=${bytesToBase64Url(deflated)}`;
  }
  return `j=${bytesToBase64Url(json)}`;
}

/** Hash payloads larger than this are ignored to avoid decompression bombs. */
const MAX_DECODED_BYTES = 200_000;

/**
 * Read a byte stream, giving up as soon as it grows past `limit` bytes, so a
 * small hash that inflates to megabytes is never held in memory in full.
 * @param {ReadableStream<Uint8Array>} stream
 * @param {number} limit
 * @returns {Promise<Uint8Array|null>} the bytes, or null when over the limit
 */
export async function readLimited(stream, limit) {
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

/**
 * Decode a URL hash (with or without "#") back into a normalised state.
 * Returns null when the hash holds no state or cannot be read.
 * @param {string} hash
 * @returns {Promise<object|null>}
 */
export async function decodeState(hash) {
  const value = String(hash ?? '').replace(/^#/, '');
  const match = /^([cj])=([A-Za-z0-9_-]+)$/.exec(value);
  if (!match || match[2].length > 40_000) return null;
  try {
    let bytes = base64UrlToBytes(match[2]);
    if (match[1] === 'c') {
      if (!canCompress()) return null;
      const inflated = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      bytes = await readLimited(inflated, MAX_DECODED_BYTES);
      if (!bytes) return null;
    }
    if (bytes.length > MAX_DECODED_BYTES) return null;
    return normalizeState(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* localStorage                                                        */
/* ------------------------------------------------------------------ */

/** Load saved state, or null. Storage may be unavailable (private mode). */
export function loadSaved(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSaved(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
