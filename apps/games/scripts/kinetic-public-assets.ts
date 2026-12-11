import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { AUTHORED } from '../src/shared/machine-authored.ts';
import { CURATED_SOURCES } from '../src/shared/machine-curated-source.ts';

// Reference-only IDs must stay out of browser assets. An adjustable part's
// identity and initial pose belong to the public board.
const privateIds = new Set(
  AUTHORED.flatMap(({ level, solution }) => {
    const publicIds = new Set(level.parts.map(({ id }) => id));
    return solution.map(({ id }) => id).filter((id) => !publicIds.has(id));
  }),
);
const privateHints = new Set(
  CURATED_SOURCES.filter(({ metadata }) => metadata.hints[2] !== metadata.hints[0]).map(
    ({ metadata }) => metadata.hints[2],
  ),
);
const directory = new URL('../dist/games/_astro/', import.meta.url);
for (const file of readdirSync(directory)) {
  if (!/\.(?:m?js|map)$/.test(file)) continue;
  const source = readFileSync(new URL(file, directory), 'utf8');
  const leaked = [...privateIds].find((id) => source.includes(id));
  if (leaked) throw Error('Authored reference recipe leaked into ' + join('_astro', file) + ': ' + leaked);
  const finalHint = [...privateHints].find(
    (hint) => source.includes(hint) || source.includes(JSON.stringify(hint).slice(1, -1)),
  );
  if (finalHint) throw Error('Unrequested construction hint leaked into ' + join('_astro', file) + ': ' + finalHint);
}
