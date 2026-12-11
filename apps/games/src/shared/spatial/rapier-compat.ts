import type { Blueprint } from '../machine.ts';
import { prepareSpace, rapierLoaderSet, setRapierLoader } from './rapier-load.ts';

/** Browsers and Node: the base64 build, fetched as its own chunk on the first spatial run. */
export function chooseCompatRapier() {
  if (!rapierLoaderSet())
    setRapierLoader(async () => (await import('@dimforge/rapier3d-deterministic-compat')).default);
}

/** Await before a spatial run in the browser. Planar designs return at once and load nothing. */
export function prepareBrowserSpace(design: Blueprint): Promise<void> {
  chooseCompatRapier();
  return prepareSpace(design);
}
