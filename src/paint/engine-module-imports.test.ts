import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const modules = join(process.cwd(), 'public/paint/modules');

// A runtime import of an unshipped module fails only when a person picks the tool.
it('ships every module the editor modules import', () => {
  const missing = readdirSync(modules)
    .filter((file) => file.endsWith('.js'))
    .flatMap((file) =>
      [...readFileSync(join(modules, file), 'utf8').matchAll(/from '\.\/([^']+)'/g)]
        .map(([, target]) => target)
        .filter((target) => !existsSync(join(modules, target)))
        .map((target) => `${file} -> ${target}`),
    );
  expect(missing).toEqual([]);
});
