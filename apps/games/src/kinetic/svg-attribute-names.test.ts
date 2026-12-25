import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const root = join(import.meta.dirname, '../components/kinetic');
const ignored =
  /\b(?:stroke(?:Width|Linecap|Linejoin|Dasharray|Opacity)|font(?:Size|Weight|Family)|textAnchor|fillOpacity)=/;

// Preact writes attribute names as they are, and browsers ignore the React spelling.
it('spells SVG attributes the way the browser reads them', () => {
  const files = readdirSync(root).filter((name) => name.endsWith('.tsx'));
  expect(files.filter((name) => ignored.test(readFileSync(join(root, name), 'utf8')))).toEqual([]);
});
