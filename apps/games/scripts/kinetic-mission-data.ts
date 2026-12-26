import { readFileSync } from 'node:fs';

// LOAD4 (specs/kinetic-first-load.md): the browser build ships the mission lists empty.
// src/kinetic/mission-data.ts imports the JSON files on demand and fills them in place.
const LISTS = ['src/shared/machine-authored-public.ts', 'src/shared/machine-curated-campaign.ts'];
const IMPORT = /^import data from '\.\/([\w-]+\.json)' with \{ type: 'json' \};$/m;

/** Code only missions use. It comes with the mission data, through a holder module. */
const REDIRECTS: Record<string, readonly [string, string]> = {
  'src/shared/machine-levels.ts': ['./machine-seeded-level.ts', './machine-seeded-deferred.ts'],
  'src/components/kinetic/MissionObjective.tsx': [
    '../../kinetic/walled-copy.ts',
    '../../kinetic/walled-text-holder.ts',
  ],
  'src/components/kinetic/MissionHints.tsx': ['../../kinetic/walled-copy.ts', '../../kinetic/walled-text-holder.ts'],
};

type Context = { environment?: { name: string } };

/** An empty list that knows how long it will be, so stored missions stay valid before the data comes. */
export function deferList(code: string, dir: string): string {
  const found = IMPORT.exec(code);
  if (!found) throw new Error('kinetic-mission-data: no JSON import in ' + dir);
  const length = (JSON.parse(readFileSync(dir + '/' + found[1], 'utf8')) as unknown[]).length;
  return code.replace(IMPORT, () => `const data = Object.assign([], { expected: ${length} });`);
}

/** Points one import at its holder module; a renamed import fails the build. */
export function redirectImport(code: string, from: string, to: string): string {
  const quoted = `from '${from}';`;
  if (!code.includes(quoted)) throw new Error(`kinetic-mission-data: no import from ${from}`);
  return code.replace(quoted, `from '${to}';`);
}

export function kineticMissionData() {
  return {
    name: 'kinetic-mission-data',
    apply: 'build' as const,
    // Before TypeScript is stripped, so the imports read as written.
    enforce: 'pre' as const,
    transform(this: Context, code: string, id: string) {
      if (this.environment?.name !== 'client') return;
      const path = id.replaceAll('\\', '/').split('?')[0]!;
      const redirect = Object.entries(REDIRECTS).find(([file]) => path.endsWith('/' + file));
      if (redirect) return { code: redirectImport(code, ...redirect[1]), map: null };
      if (!LISTS.some((list) => path.endsWith('/' + list))) return;
      return { code: deferList(code, path.slice(0, path.lastIndexOf('/'))), map: null };
    },
  };
}
