import { createSsrHarness } from '@workbench-soft/accessibility-checks/ssr';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { afterEach, expect } from 'vitest';

declare module 'vitest' {
  interface Matchers<R, T> {
    toBeAccessible(): Promise<void>;
  }
}

const require = createRequire(import.meta.url);
const fixture = createSsrHarness(JSDOM, readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
expect.extend(fixture.matchers);
afterEach(() => fixture.cleanup());

export const renderDocument = (markup: string) => fixture.render(markup);
