import { AxeBuilder } from '@axe-core/playwright';
import { browserMatchers } from '@workbench-soft/accessibility-checks';
import { axeSource } from '@workbench-soft/accessibility-checks/axe-source';
import { expect } from 'vitest';
import { mkdir, writeFile } from 'node:fs/promises';
import type {} from '../../src/paint/accessibility-matchers';

let scan = 0;
expect.extend(
  browserMatchers(async (page, options) => {
    const result = await new AxeBuilder({ page, axeSource }).options(options).analyze();
    if (result.violations.length || result.incomplete.some((rule) => rule.id === 'color-contrast')) {
      await mkdir('artifacts/paint-accessibility', { recursive: true });
      await writeFile(
        `artifacts/paint-accessibility/scan-${Date.now()}-${++scan}.json`,
        JSON.stringify(result, null, 2),
      );
    }
    return result;
  }),
);
