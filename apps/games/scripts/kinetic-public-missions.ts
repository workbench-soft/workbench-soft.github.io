import { readFileSync, writeFileSync } from 'node:fs';
import { AUTHORED } from '../src/shared/machine-authored.ts';
import { CURATED_SOURCES } from '../src/shared/machine-curated-source.ts';

const concepts = new Map(CURATED_SOURCES.map((puzzle) => [puzzle.level, puzzle.metadata.hints[0]]));
const constructionHints = CURATED_SOURCES.filter(({ metadata }) => metadata.hints[2] !== metadata.hints[0]);
function publicLevel(level: (typeof AUTHORED)[number]['level']) {
  const duplicates = constructionHints.filter(({ metadata }) => level.hint?.includes(metadata.hints[2]));
  // Exact-route revisions reuse the same hint. Prefer the closest title when
  // several timing missions share one legacy construction instruction.
  const words = new Set(level.title.toLowerCase().split(/\W+/));
  const score = (puzzle: (typeof duplicates)[number]) =>
    puzzle.level.title
      .toLowerCase()
      .split(/\W+/)
      .filter((word) => words.has(word)).length;
  const duplicate = duplicates.toSorted((a, b) => score(b) - score(a))[0];
  const hint = concepts.get(level) ?? duplicate?.metadata.hints[0] ?? level.hint;
  return { ...level, hint };
}

const path = new URL('../src/shared/machine-authored-public.json', import.meta.url);
const data =
  JSON.stringify(
    AUTHORED.map(({ level }) => publicLevel(level)),
    null,
    2,
  ) + '\n';
if (process.argv.includes('--write')) {
  writeFileSync(path, data);
  console.log('Updated public metadata for ' + AUTHORED.length + ' authored missions.');
} else if (JSON.stringify(JSON.parse(readFileSync(path, 'utf8'))) !== JSON.stringify(JSON.parse(data))) {
  throw Error('Public mission data is stale. Run pnpm generate:kinetic-missions and commit the result.');
}
