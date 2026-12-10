import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countLiterals, ratchetFailures, scanLiterals } from './literal-scan.ts';

const appRoot = join(import.meta.dirname, '../../..');
const baseline = JSON.parse(readFileSync(join(import.meta.dirname, 'literal-baseline.json'), 'utf8')) as Record<
  string,
  number
>;

describe('Kinetic hard-coded English', () => {
  it('counts capitalised multi-word literals only', () => {
    expect(countLiterals(`label: 'Run machine', id: 'run-machine', k: "OK", t: \`Parts library\``)).toBe(2);
  });

  it('adds no English literal outside a 9-language catalogue', () => {
    const failures = ratchetFailures(scanLiterals(appRoot), baseline);
    expect(
      failures,
      'Move the new text into a defineCopy catalogue in all 9 languages (specs/kinetic-localization.md)',
    ).toEqual([]);
  }, 60_000);
});
