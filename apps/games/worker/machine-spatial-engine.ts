import { spaceOf } from '../src/shared/machine-space.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import { prepareSpace, rapierLoaded, rapierLoaderSet } from '../src/shared/spatial/rapier-load.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { chooseWorkerdRapier } from './rapier-workerd-loader.ts';

// The Durable Object computes spatial rooms with the precompiled Worker build; tests may set another first.
if (!rapierLoaderSet()) chooseWorkerdRapier();
type Run = { stop(): void; publish(hooks: RunHooks): void };

/**
 * Runs `start` now, or once Rapier is ready for a spatial design; planar runs never wait.
 * A failed load stops the run and publishes the paused state, so players see it halt.
 */
export function whenSpaceReady(design: Blueprint, run: Run, hooks: RunHooks, start: () => void) {
  if (spaceOf(design) !== 'spatial' || rapierLoaded()) return start();
  prepareSpace(design).then(start, (error: unknown) => {
    console.error('Spatial physics failed to load', error);
    run.stop();
    run.publish(hooks);
  });
}
