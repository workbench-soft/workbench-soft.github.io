import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/** Most gzip bytes of script each screen downloads before a person can use it. */
export const FIRST_LOAD_LIMITS = { menu: 300_000, workshop: 385_000 } as const;
const SCREENS = { menu: 'mount-main-menu', workshop: 'mount-workshop' } as const;
export type Screen = keyof typeof SCREENS;

const named = (code: string, pattern: RegExp) => [...new Set([...code.matchAll(pattern)].map((match) => match[1]!))];
const staticImports = (code: string) => named(code, /(?:from|import)\s*["']\.\/([\w.-]+\.js)["']/g);
const dynamicImports = (code: string) => named(code, /import\(\s*[`"']\.\/([\w.-]+\.js)[`"']\s*\)/g);

/** Sizes of the page scripts plus each screen's chunk and everything it imports at once. */
export function firstLoadSizes(dist: string, page = 'kinetic/index.html'): Record<Screen, number> {
  const assets = join(dist, '_astro');
  const code = new Map<string, string>();
  const read = (file: string) => code.get(file) ?? code.set(file, readFileSync(join(assets, file), 'utf8')).get(file)!;
  const graph = (roots: string[]) => {
    const seen = new Set<string>();
    const queue = [...roots];
    for (let file = queue.pop(); file; file = queue.pop()) {
      if (seen.has(file)) continue;
      seen.add(file);
      queue.push(...staticImports(read(file)));
    }
    return seen;
  };
  const entries = named(readFileSync(join(dist, page), 'utf8'), /_astro\/([\w.-]+\.js)/g);
  const base = graph(entries);
  const chunks = [...base].flatMap((file) => dynamicImports(read(file)));
  const size = (screen: Screen) => {
    const chunk = chunks.find((file) => file.startsWith(SCREENS[screen] + '.'));
    if (!chunk) throw new Error(`kinetic-first-load: no ${SCREENS[screen]} chunk in ${page}`);
    return [...graph([...base, chunk])].reduce((sum, file) => sum + gzipSync(read(file), { level: 9 }).length, 0);
  };
  return { menu: size('menu'), workshop: size('workshop') };
}

/** One line per screen over its limit. */
export function overLimits(sizes: Record<Screen, number>, limits: Record<Screen, number> = FIRST_LOAD_LIMITS) {
  return (Object.keys(limits) as Screen[])
    .filter((screen) => sizes[screen] > limits[screen])
    .map((screen) => `${screen}: ${sizes[screen]} bytes, limit ${limits[screen]}`);
}
