import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const [runnerFile, codemodFile] = process.argv.slice(2);
assert.ok(runnerFile && codemodFile, 'Provide runner and codemod inventory files');
const runner = readFileSync(runnerFile, 'utf8');
const codemod = readFileSync(codemodFile, 'utf8');
const prefix = 'src/components/kinetic/';
const authored = /src\/components\/kinetic\/[\w./-]+\.test\.[cm]?[jt]sx?/g;

function normalize(file: string) {
  const trimmed = file.trim().replace(/\\/g, '/');
  return trimmed.startsWith('/') ? relative(process.cwd(), resolve(trimmed)).replace(/\\/g, '/') : trimmed;
}
function paths(input: string) {
  return new Set(
    [...input.matchAll(authored)].map((match) => normalize(match[0])).filter((path) => path.startsWith(prefix)),
  );
}
const expected = paths(runner);
const found = paths(codemod);
assert.ok(expected.size, 'Vitest did not list authored Kinetic test files');
const missing = [...expected].filter((path) => !found.has(path)).toSorted();
const unexpected = [...found].filter((path) => !expected.has(path)).toSorted();
console.log(JSON.stringify({ expected: expected.size, discovered: found.size, missing, unexpected }, null, 2));
assert.deepEqual(missing, [], 'Codemod skipped runner-selected authored suites');
assert.deepEqual(unexpected, [], 'Codemod listed files not selected by Vitest');
