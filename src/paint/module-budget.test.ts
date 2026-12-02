import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Paint module size budget', () => {
  for (const directory of ['modules', 'styles']) {
    const root = new URL('../../public/paint/' + directory + '/', import.meta.url);
    for (const file of readdirSync(root).filter((name) => /\.(js|css)$/.test(name))) {
      it(directory + '/' + file + ' stays within 100 lines', () => {
        const source = readFileSync(new URL(file, root), 'utf8').trimEnd();
        expect(source.split('\n').length).toBeLessThanOrEqual(100);
      });
    }
  }
});
