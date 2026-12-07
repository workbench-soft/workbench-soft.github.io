import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse } from './kinetic-history-support.ts';
import { nativeSelectLatch } from './kinetic-a11y-editing.ts';
import { nativeTabTo } from './kinetic-a11y-focus.ts';
import { accessibilityShot, accessibilityObservations } from './kinetic-a11y-evidence.ts';
import { portDestination, portStart } from './kinetic-port-support.ts';
import { portCommit } from './kinetic-port-commit.ts';

export async function nativePortAuthoring(
  page: Page,
  watch: HistoryWatch,
  ids: { source: string; latch: string },
  label: string,
) {
  const before = historyState(watch).design;
  await nativeTabTo(page, '#unlink-selected');
  const removed = await historyCommit(
    page,
    [watch],
    () => page.keyboard.press('Enter'),
    { ...before, links: [] },
    'unlink',
  );
  assert.equal(await page.locator('#unlink-selected').evaluate((node) => node === document.activeElement), true);
  await portStart(page, ids.latch, 'reset');
  await portDestination(page, ids.source, 'signal-out');
  assert.match((await page.locator('#connection-preview').textContent()) ?? '', /Signal OUT → RESET input/);
  await nativeTabTo(page, '#connection-target');
  await accessibilityShot(page, label + '-native-ports');
  const connected = await portCommit(page, [watch]);
  assert.equal(connected.link.targetPort, 'reset');
  assert.equal(connected.link.from, ids.source);
  await historyReverse(page, [watch], 'undo', removed.after.design, async () => {
    await nativeTabTo(page, '#inspector-history-undo');
    await page.keyboard.press('Enter');
  });
  await historyReverse(page, [watch], 'undo', before, async () => {
    await nativeTabTo(page, '#inspector-history-undo');
    await page.keyboard.press('Enter');
  });
  await nativeSelectLatch(page, ids.latch);
  accessibilityObservations.push({
    check: 'native-port-authoring-and-exact-reversal',
    label,
    type: connected.link.type,
    targetPort: connected.link.targetPort,
  });
}
