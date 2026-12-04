// @ts-check
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { posix } from 'node:path';
import { gzipSync } from 'node:zlib';

/** @param {(path: string) => Promise<string>} read */
async function collectSizes(read) {
  const pending = ['public/paint/modules/model-store.js'];
  const seen = new Set();
  const files = [];
  while (pending.length) {
    const path = pending.shift();
    if (!path || seen.has(path)) continue;
    seen.add(path);
    const source = await read(path);
    files.push({ path, rawBytes: Buffer.byteLength(source), gzipBytes: gzipSync(source).byteLength });
    for (const match of source.matchAll(/^import\s+.*?\sfrom\s+['"]([.][/]([^'"]+))['"]/gm)) {
      pending.push(posix.join(posix.dirname(path), match[1]));
    }
  }
  return {
    files,
    modules: files.length,
    rawBytes: files.reduce((sum, file) => sum + file.rawBytes, 0),
    gzipBytes: files.reduce((sum, file) => sum + file.gzipBytes, 0),
  };
}

/** @param {string} baseline */
export async function measureModuleSizes(baseline) {
  const cwd = new URL('..', import.meta.url);
  const before = await collectSizes(async (path) =>
    execFileSync('git', ['show', baseline + ':' + path], { encoding: 'utf8', cwd }),
  );
  const after = await collectSizes((path) => readFile(new URL('../' + path, import.meta.url), 'utf8'));
  return {
    scope: 'model-store static module graph; raw source and gzip per module, not whole-editor bundle',
    baseline,
    before,
    after,
    delta: {
      modules: after.modules - before.modules,
      rawBytes: after.rawBytes - before.rawBytes,
      gzipBytes: after.gzipBytes - before.gzipBytes,
    },
  };
}
