import { setRapierLoader } from '../src/shared/spatial/rapier-load.ts';

/** Points the shared spatial loader at the precompiled Worker build of Rapier. */
export function chooseWorkerdRapier() {
  setRapierLoader(async () => (await import('./rapier-workerd.ts')).default);
}
