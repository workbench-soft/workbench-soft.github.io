import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { rangeSettings } from './engine/tool-settings';

// The standalone page has static controls; a missing one stops the editor at startup.
it('gives the standalone editor a control for every range setting', () => {
  const page = readFileSync(join(process.cwd(), 'public/paint/index.html'), 'utf8');
  const missing = rangeSettings.flatMap(({ id }) => [id, id + 'Value']).filter((id) => !page.includes(`id="${id}"`));
  expect(missing).toEqual([]);
});
