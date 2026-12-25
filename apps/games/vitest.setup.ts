import axe from 'axe-core';
import { afterAll, expect } from 'vitest';
import { domMatchers } from '@workbench-soft/accessibility-checks';

expect.extend(domMatchers(axe));
import { chooseCompatRapier } from './src/shared/spatial/rapier-compat.ts';

// Node loads the base64 Rapier build; spatial references and rooms await it before their first step.
chooseCompatRapier();

// Preact 11 runs effect cleanups up to 35 ms after a component leaves the page. Without this
// wait, the last test's cleanup can start when the file's `window` is already gone.
const later = globalThis.setTimeout;
const pause = (ms: number) => new Promise((done) => later(done, ms));
afterAll(async () => {
  if (typeof window === 'undefined') return;
  await pause(40);
  await pause(5);
});
