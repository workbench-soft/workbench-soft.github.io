import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { groupIds, selectGroup } from './kinetic-group-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReady } from './kinetic-history-support.ts';
import { assertFragmentClone } from './kinetic-fragment-shape.ts';

export const fragmentTimings: { operation: string; parts: number; milliseconds: number }[] = [];
export const selectedFragment = (design: Blueprint, ids: string[]): Blueprint => ({
  parts: design.parts.filter((part) => ids.includes(part.id)),
  links: design.links.filter((link) => ids.includes(link.from) && ids.includes(link.to)),
});
export const fragmentText = (design: Blueprint) =>
  JSON.stringify({ format: 'kinetic-fragment', schemaVersion: 1, catalogVersion: 1, design });

export async function fragmentReady(page: Page, watch: HistoryWatch) {
  await historyReady(page, watch);
  assert.ok(historyState(watch).editCapabilities?.includes('edit-fragments'));
}

export async function fragmentSelection(page: Page, ids: string[]) {
  await page.waitForFunction((expected) => {
    const actual = Array.from(document.querySelectorAll('#group-selection input:checked'))
      .map((node) => node.getAttribute('data-part-id'))
      .toSorted();
    return JSON.stringify(actual) === JSON.stringify(expected);
  }, ids.toSorted());
  assert.deepEqual(await groupIds(page), ids.toSorted());
}

export async function fragmentDelete(
  page: Page,
  watches: HistoryWatch[],
  ids: string[],
  action?: () => Promise<unknown>,
) {
  await selectGroup(page, ids);
  const design = historyState(watches[0]).design;
  const expected = {
    parts: design.parts.filter((part) => !ids.includes(part.id)),
    links: design.links.filter((link) => !ids.includes(link.from) && !ids.includes(link.to)),
  };
  const start = performance.now();
  const result = await historyCommit(
    page,
    watches,
    action ?? (() => page.locator('#delete').click()),
    expected,
    'delete-parts',
  );
  assert.deepEqual(
    result.command.edit?.bases?.toSorted((a, b) => a.id.localeCompare(b.id)),
    design.parts.filter((part) => ids.includes(part.id)).toSorted((a, b) => a.id.localeCompare(b.id)),
  );
  fragmentTimings.push({ operation: 'delete', parts: ids.length, milliseconds: performance.now() - start });
  return result;
}

export async function fragmentInsert(
  page: Page,
  watches: HistoryWatch[],
  source: Blueprint,
  action: () => Promise<unknown>,
  operation = 'insert-fragment',
) {
  const start = performance.now();
  const result = await historyCommit(page, watches, action, undefined, operation);
  const fragment =
    operation === 'duplicate-parts'
      ? {
          parts: result.after.design.parts.filter((p) => !result.before.design.parts.some((old) => old.id === p.id)),
          links: result.after.design.links.filter((p) => !result.before.design.links.some((old) => old.id === p.id)),
        }
      : (result.command.edit as { fragment?: Blueprint }).fragment;
  assert.ok(fragment);
  const { dx, dy } = assertFragmentClone(source, fragment, result.before.design);
  assert.deepEqual(result.after.design, {
    parts: [...result.before.design.parts, ...fragment.parts],
    links: [...result.before.design.links, ...fragment.links],
  });
  await fragmentSelection(
    page,
    fragment.parts.map((part) => part.id),
  );
  fragmentTimings.push({ operation: 'insert', parts: source.parts.length, milliseconds: performance.now() - start });
  return { ...result, fragment, dx, dy };
}

export async function fragmentShot(page: Page, name: string) {
  if (process.env.KINETIC_SCREENSHOT_DIR) {
    await page.waitForTimeout(350);
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-fragment-' + name + '.png' });
  }
}
