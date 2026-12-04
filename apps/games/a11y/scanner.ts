import { AxeBuilder } from '@axe-core/playwright';
import { axeSource } from '@workbench-soft/accessibility-checks/axe-source';
import { browserMatchers } from '@workbench-soft/accessibility-checks';
import { mkdir, writeFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import assert from 'node:assert/strict';

let sequence = 0;
type Scan = Awaited<ReturnType<AxeBuilder['analyze']>>;
export function gameMatchers(legacy = false, observe?: (result: Scan) => Promise<void>) {
  return browserMatchers<Page>(async (page, options) => {
    if (legacy) assert.equal(await page.locator('iframe').count(), 0, 'In-page audit requires no frames');
    const result = await new AxeBuilder({ page, axeSource }).setLegacyMode(legacy).options(options).analyze();
    await mkdir('artifacts/accessibility', { recursive: true });
    await writeFile(`artifacts/accessibility/scan-${Date.now()}-${++sequence}.json`, JSON.stringify(result, null, 2));
    await observe?.(result);
    return result;
  });
}
