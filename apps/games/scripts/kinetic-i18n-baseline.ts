// Prints, or with --write lowers, the per-file count of hard-coded English in Kinetic.
// The ratchet test fails when a file holds more than this baseline allows.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { scanLiterals } from '../src/kinetic/i18n/literal-scan.ts';

const appRoot = join(import.meta.dirname, '..');
const file = join(appRoot, 'src/kinetic/i18n/literal-baseline.json');
const actual = scanLiterals(appRoot);
const total = Object.values(actual).reduce((sum, n) => sum + n, 0);

if (process.argv.includes('--write')) {
  writeFileSync(file, JSON.stringify(actual, null, 2) + '\n');
  console.log(`Baseline: ${total} literals in ${Object.keys(actual).length} files.`);
} else {
  const old = JSON.parse(readFileSync(file, 'utf8')) as Record<string, number>;
  const before = Object.values(old).reduce((sum, n) => sum + n, 0);
  console.log(`Now ${total} literals in ${Object.keys(actual).length} files; baseline ${before}.`);
}
