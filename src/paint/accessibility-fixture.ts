import { createSsrHarness } from '@workbench-soft/accessibility-checks/ssr';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { afterEach, expect } from 'vitest';
import type {} from './accessibility-matchers';

const require = createRequire(import.meta.url);
const source = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const harness = createSsrHarness(JSDOM, source);
expect.extend(harness.matchers);
afterEach(() => harness.cleanup());

export const renderDocument = (markup: string) => harness.render(markup);
