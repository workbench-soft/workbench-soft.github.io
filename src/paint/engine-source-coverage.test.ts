import { existsSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { paintEngineModules } from '../../scripts/paint-engine-modules.mjs';

it('registers a canonical TypeScript source for every standalone Paint engine module', () => {
  const runtime = readdirSync(new URL('../../public/paint/modules/', import.meta.url))
    .filter((name) => name.endsWith('.js'))
    .map((name) => name.slice(0, -3))
    .sort();
  expect([...paintEngineModules].sort()).toEqual(runtime);
  const missing = runtime.filter((name) => !existsSync(new URL('./engine/' + name + '.ts', import.meta.url)));
  expect(missing).toEqual([]);
});
