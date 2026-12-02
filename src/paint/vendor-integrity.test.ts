import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Paint locally served dependencies', () => {
  it.each(['index.js', 'LICENSE'])('serves unmodified pinned idb %s', (name) => {
    const local = readFileSync(new URL('../../public/paint/vendor/idb/' + name, import.meta.url));
    const upstream = readFileSync(
      new URL('../../node_modules/idb/' + (name === 'index.js' ? 'build/' : '') + name, import.meta.url),
    );
    expect(local.equals(upstream)).toBe(true);
  });
});
