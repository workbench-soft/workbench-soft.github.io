import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { historyIdle, historySaved, historyUi } from './kinetic-history-ui-support.ts';
export { historyReady, historySaved, historyUi } from './kinetic-history-ui-support.ts';
import {
  historyAtomic,
  historyPeers,
  historyState,
  historyView,
  type HistoryWatch,
} from './kinetic-history-observer.ts';

export async function historyCommit(
  page: Page,
  watches: HistoryWatch[],
  action: () => Promise<unknown>,
  expected?: Blueprint,
  kind?: string,
) {
  await historyIdle(page);
  await historyPeers(watches);
  const before = historyState(watches[0]);
  const starts = watches.map((watch) => ({ states: watch.states.length, commands: watch.commands.length }));
  await action();
  await until(
    () => watches.every((watch) => historyState(watch).rev === before.rev + 1),
    'One committed edit revision reaches all history observers',
  );
  const after = historyState(watches[0]);
  const commands = watches[0].commands.slice(starts[0].commands);
  assert.equal(commands.length, 1, 'One public action sends one durable envelope');
  const command = commands[0];
  assert.equal(command.t, 'edit-command');
  assert.equal(command.v, 1);
  assert.equal(command.expectedRev, before.rev);
  assert.ok(command.commandId);
  if (kind) assert.equal(command.edit?.t, kind);
  historyAtomic(
    before,
    expected ?? after.design,
    watches,
    starts.map((start) => start.states),
  );
  for (const [index, watch] of watches.entries())
    if (index) assert.equal(watch.commands.length, starts[index].commands, 'Peers never echo another author edit');
  await until(() => watches[0].acknowledgements.includes(command.commandId!), 'The durable receipt arrives');
  await historySaved(page);
  return { before, after, command };
}

export async function historyReverse(
  page: Page,
  watches: HistoryWatch[],
  direction: 'undo' | 'redo',
  expected: Blueprint,
  action?: () => Promise<unknown>,
) {
  await openPanel(page, 'inspector');
  await historyIdle(page);
  const head = historyView(watches[0])[direction];
  assert.ok(head?.canApply, 'The author has a reversible history entry');
  const result = await historyCommit(
    page,
    watches,
    action ?? (() => page.locator('#inspector-history-' + direction).click()),
    expected,
    'history-' + direction,
  );
  assert.equal(result.command.edit?.id, head.id, 'History targets the original authored command ID');
  await historyUi(page, watches[0]);
  return result;
}

export const movedDesign = (design: Blueprint, ids: string[], dx: number, dy: number): Blueprint => ({
  ...design,
  parts: design.parts.map((part) => (ids.includes(part.id) ? { ...part, x: part.x + dx, y: part.y + dy } : part)),
});

export async function historyShot(page: Page, name: string) {
  if (process.env.KINETIC_SCREENSHOT_DIR) {
    // Preserve native focus while allowing the browser's transient tap highlight to fade.
    await page.waitForTimeout(350);
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-history-' + name + '.png' });
  }
}
