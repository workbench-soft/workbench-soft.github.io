import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { fragmentDesign } from '../src/shared/machine-fragment-fixture.ts';
import { emptyFragmentWorkshop } from './kinetic-fragment-fixture-support.ts';
import { fragmentInsert } from './kinetic-fragment-support.ts';
import { pasteFragmentText } from './kinetic-fragment-text-paste.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';

export async function arrangeFixture(page: Page, watches: HistoryWatch[]) {
  await emptyFragmentWorkshop(page, watches);
  const source = fragmentDesign();
  const result = await fragmentInsert(page, watches, source, () => pasteFragmentText(page, source));
  const ids = result.fragment.parts.map((part) => part.id),
    selected = ids.slice(0, 6);
  assert.equal(result.fragment.links.length, 4);
  assert.ok(result.fragment.links.some((link) => link.targetPort === 'reset'));
  assert.equal(result.fragment.parts[3].clutchTorque, 7.5);
  return { ids, selected, design: result.after.design };
}
