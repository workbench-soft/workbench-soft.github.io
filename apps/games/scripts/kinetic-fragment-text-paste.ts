import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { openClipboardText } from './kinetic-fragment-fallback-smoke.ts';
import { fragmentText } from './kinetic-fragment-support.ts';

export async function pasteFragmentText(page: Page, fragment: Blueprint) {
  await openClipboardText(page);
  await page.locator('#clipboard-text').fill(fragmentText(fragment));
  await page.locator('#paste-text').click();
}
