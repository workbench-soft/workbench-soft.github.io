import type RAPIER from '@dimforge/rapier3d-deterministic-compat';
import { spaceOf } from '../machine-space.ts';
import type { Blueprint } from '../machine.ts';

export type RapierApi = typeof RAPIER;
/** Replay and checkpoint identity of the spatial engine; bump on any change to the step. */
export const SPATIAL_ENGINE = 'kinetic-rapier3d-deterministic-0.21.0-v34';

let api: RapierApi | undefined;
let loading: Promise<RapierApi> | undefined;
// Each platform names its build: browsers and Node the base64 one (rapier-compat.ts), the Worker
// its precompiled one. No default here, so neither build lands in a bundle that never asks for it.
let loader: (() => Promise<RapierApi>) | undefined;

export function rapierLoaderSet(): boolean {
  return loader !== undefined;
}

/** Sets how Rapier is fetched. Call before the first `loadRapier`. */
export function setRapierLoader(next: () => Promise<RapierApi>) {
  if (loading) throw Error('Rapier is already loading');
  loader = next;
}

/** Rapier stays out of planar bundles: only a spatial world awaits this dynamic import. */
export function loadRapier(): Promise<RapierApi> {
  if (!loader) return Promise.reject(Error('No Rapier build is set for this platform.'));
  loading ??= loader()
    .then(async (loaded) => {
      await loaded.init();
      api = loaded;
      return loaded;
    })
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    });
  return loading;
}

export function rapierLoaded(): boolean {
  return api !== undefined;
}

export function rapier(): RapierApi {
  if (!api) throw Error('Spatial physics is not loaded. Await loadRapier() before the first step.');
  return api;
}

/** Awaited before the first tick of a run: loads Rapier for spatial designs only. */
export async function prepareSpace(design: Blueprint): Promise<void> {
  if (spaceOf(design) === 'spatial') await loadRapier();
}
