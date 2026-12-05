import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { closePanels, selectPart } from './kinetic-panel-smoke-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { atomicTranslation, latest, peersAgree, type GroupWatch } from './kinetic-group-observer.ts';
import { dragGroup, expectGroup, groupPoint, resetGroupView, selectGroup } from './kinetic-group-support.ts';

async function startPreview(page: Page, watch: GroupWatch, id: string) {
  await resetGroupView(page);
  const point = await groupPoint(
    page,
    latest(watch).design.parts.find((part) => part.id === id)!,
  );
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x + 45, point.y + 20, { steps: 4 });
}

export async function groupRemoteSmoke(a: Page, b: Page, watches: GroupWatch[], ids: string[]) {
  const [driver, gear, spare] = ids;
  await selectGroup(a, [driver, gear]);
  await selectPart(b, gear);
  await closePanels(b);
  await b.locator('#board').focus();
  await peersAgree(watches);
  const baseline = watches[0].edits.length;
  const original = latest(watches[0]);
  console.log('Group remote: peer edit cancels the entire pending preview');
  await startPreview(a, watches[0], driver);
  await b.keyboard.press('ArrowRight');
  await until(() => latest(watches[0]).rev === original.rev + 1, 'Peer edit reaches the dragging client');
  await a.mouse.up();
  const expected = {
    ...original.design,
    parts: original.design.parts.map((part) => (part.id === gear ? { ...part, x: part.x + 10 } : part)),
  };
  assert.deepEqual(latest(watches[0]).design, expected, 'Only the peer change survives');
  assert.equal(watches[0].edits.length, baseline, 'The cancelled group never submits stale bases');
  await b.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await b.keyboard.press('ArrowLeft');
  await until(() => latest(watches[0]).rev === original.rev + 2, 'Peer restores the linked gear spacing');
  await peersAgree(watches);

  console.log('Group remote: simulation cancels a preview and paused groups cannot move');
  await startPreview(a, watches[0], driver);
  await b.locator('#play').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await a.mouse.up();
  await b.locator('#pause').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  assert.equal(await a.locator('#move-right').isDisabled(), true);
  await a.locator('#board').press('ArrowRight');
  assert.equal(watches[0].edits.length, baseline, 'Running/paused group gestures never edit');
  await b.locator('#reset').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await peersAgree(watches);

  console.log('Group remote: deletion cancels without partial movement or resurrection');
  await selectPart(b, gear);
  await closePanels(b);
  await b.locator('#board').focus();
  const before = latest(watches[0]);
  const states = watches[0].states.length;
  await startPreview(a, watches[0], driver);
  await b.keyboard.press('Delete');
  await until(() => latest(watches[0]).rev === before.rev + 1, 'Peer deletion reaches the dragging client');
  await a.mouse.up();
  await peersAgree(watches);
  assert.equal(
    latest(watches[0]).design.parts.some((part) => part.id === gear),
    false,
  );
  assert.deepEqual(
    latest(watches[0]).design.parts.find((part) => part.id === driver),
    before.design.parts.find((part) => part.id === driver),
  );
  for (const state of watches[0].states.slice(states))
    assert.deepEqual(state.design, state.rev === before.rev ? before.design : latest(watches[1]).design);
  assert.equal(watches[0].edits.length, baseline, 'Deleting one member cannot commit the rest of the preview');
  await expectGroup(a, [driver]);
  await selectGroup(a, [driver, spare]);
  await resetGroupView(a);
  const part = latest(watches[0]).design.parts.find((item) => item.id === driver)!;
  const groupStart = await groupPoint(a, part);
  const groupEnd = await groupPoint(a, { x: part.x + 12, y: part.y + 9 });
  await atomicTranslation(watches, [driver, spare], () => dragGroup(a, groupStart, groupEnd));
}
