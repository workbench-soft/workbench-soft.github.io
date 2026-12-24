import { readFile, writeFile } from 'node:fs/promises';
import { transpilePaintModule } from './sync-paint-engine.mjs';

// Workers load their modules at run time, so a page and a worker share one cached copy.
export const paintWorkers = ['inpaint-worker', 'smart-selection-worker'];
export const paintWorkerOutput = (name) => new URL('../public/paint/' + name + '.js', import.meta.url);

export async function buildPaintWorker(name) {
  const path = 'src/paint/engine/' + name + '-entry.ts';
  const source = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  return transpilePaintModule(path, source.replaceAll(" from './", " from './modules/"));
}

if (import.meta.main)
  for (const name of paintWorkers) await writeFile(paintWorkerOutput(name), await buildPaintWorker(name));
