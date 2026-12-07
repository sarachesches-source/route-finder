// Saves openrouteservice answers to disk, so asking the exact same question again
// (same start, length, shape) costs no API quota. Server/CLI only: uses the file system.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { tmpdir } from 'node:os';

/**
 * Where cached answers live: CACHE_DIR if set; on Vercel (read-only disk except the temp
 * folder) a temp folder, which is wiped now and then; otherwise .cache/ in the project.
 */
export function cacheDir(name) {
  const root = process.env.CACHE_DIR || (process.env.VERCEL ? path.join(tmpdir(), 'hillgorithm-cache') : '.cache');
  return path.join(root, name);
}

// openrouteservice moved to api.heigit.org (old address shut down 2026-11-24). Answers are still
// filed under the old address, so everything saved before the move keeps working.
const filedAs = (url) => String(url)
  .replace('https://api.heigit.org/openrouteservice/', 'https://api.openrouteservice.org/')
  .replace('https://api.heigit.org/openpoiservice/v0/', 'https://api.openrouteservice.org/');

/**
 * Wrap a fetch function with a disk cache. Only successful answers are saved.
 * The returned function has `.stats` = { hits, misses } for reporting.
 */
export function cachedFetch(fetchImpl, { dir = cacheDir('ors'), maxAgeDays = 30 } = {}) {
  const stats = { hits: 0, misses: 0 };
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;

  const wrapped = async (url, init = {}) => {
    // The key covers the question asked, not the API key, so it survives a key change.
    const key = createHash('sha256').update(`${filedAs(url)}\n${init.body ?? ''}`).digest('hex').slice(0, 32);
    const file = path.join(dir, `${key}.json`);
    try {
      if (Date.now() - statSync(file).mtimeMs < maxAgeMs) {
        const data = JSON.parse(readFileSync(file, 'utf8'));
        stats.hits++;
        return answer(data);
      }
    } catch { /* not cached yet, or unreadable: ask the real service */ }

    const res = await fetchImpl(url, init);
    if (!res.ok) return res; // errors (quota, rate limit) are never cached
    stats.misses++;
    const data = await res.json();
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(file, JSON.stringify(data));
    } catch { /* can't write the cache: still return the answer */ }
    return answer(data, res.headers);
  };
  wrapped.stats = stats;
  return wrapped;
}

function answer(data, headers) {
  return { ok: true, status: 200, headers, json: async () => data, text: async () => JSON.stringify(data) };
}
