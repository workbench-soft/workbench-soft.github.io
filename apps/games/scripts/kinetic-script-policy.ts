import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// The visit counter on every page loads its beacon from this host (src/layouts/Page.astro).
const BEACON_HOST = 'https://static.cloudflareinsights.com';
// Inline scripts run only when their exact text was built here; data blocks such as JSON-LD never run.
const INLINE = /<script(?![^>]*\ssrc=)((?:\s[^>]*)?)>([\s\S]*?)<\/script>/gi;
const DATA_TYPE = /\stype=["']?application\/(?:ld\+)?json/i;

/** Returns the base64 SHA-256 source of each inline script in one page. */
export function inlineScriptHashes(html: string): string[] {
  const hashes: string[] = [];
  for (const [, attributes, body] of html.matchAll(INLINE)) {
    if (DATA_TYPE.test(attributes ?? '')) continue;
    hashes.push(
      `'sha256-${createHash('sha256')
        .update(body ?? '', 'utf8')
        .digest('base64')}'`,
    );
  }
  return hashes;
}

/** One policy for every page: same-origin scripts, the beacon host and the built inline scripts. */
export function scriptPolicy(pages: readonly string[]): string {
  const hashes = [...new Set(pages.flatMap(inlineScriptHashes))].toSorted();
  // Rapier's physics engine compiles WebAssembly; 'wasm-unsafe-eval' allows that and no JavaScript eval.
  return ["script-src 'self' 'wasm-unsafe-eval'", BEACON_HOST, ...hashes].join(' ');
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

/** Reads every built page under dist/games, the pages the web Worker serves. */
export function builtScriptPolicy(root = 'dist/games'): string {
  return scriptPolicy(htmlFiles(root).map((file) => readFileSync(file, 'utf8')));
}
