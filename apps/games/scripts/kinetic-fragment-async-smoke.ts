import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { clipboardHeld, releaseClipboard, setClipboardFault } from './kinetic-fragment-clipboard-faults.ts';
import { fragmentReady, fragmentText, selectedFragment } from './kinetic-fragment-support.ts';
import type { FragmentFaults } from './kinetic-fragment-fault-route.ts';
import { fragmentCopyRace } from './kinetic-fragment-copy-race.ts';

export async function fragmentAsyncSmoke(
  a: Page,
  b: Page,
  watches: HistoryWatch[],
  ids: string[],
  faults: FragmentFaults,
) {
  console.log('Fragments clipboard: delayed reads refuse stale selection, revision, camera and phase contexts');
  const selected = ids.slice(0, 8);
  const source = selectedFragment(historyState(watches[0]).design, selected);
  await a.bringToFront();
  await a.evaluate((text) => navigator.clipboard.writeText(text), fragmentText(source));
  const cases: [string, () => Promise<unknown>][] = [
    [
      'selection ABA',
      async () => {
        await selectPart(a, ids[9]);
        await selectGroup(a, selected);
      },
    ],
    ['camera', () => a.locator('#zoom-in').click()],
    ['peer revision', () => historyNudge(b, [watches[1], watches[0]], ids[9], 'right')],
    [
      'phase',
      async () => {
        await b.locator('#play').click();
        await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
      },
    ],
    [
      'connection',
      async () => {
        faults.offline = true;
        await faults.disconnect!();
        await a.waitForFunction(() => document.getElementById('status')?.textContent !== 'Connected');
      },
    ],
  ];
  for (const [name, change] of cases) {
    await a.bringToFront();
    await selectGroup(a, selected);
    await setClipboardFault(a, 'read');
    await a.locator('#paste-selection').click();
    await clipboardHeld(a);
    const sent = watches[0].commands.length;
    await change();
    const beforeRelease = historyState(watches[0]);
    await releaseClipboard(a);
    await a.locator('#clipboard-status').filter({ hasText: 'Paste cancelled because' }).waitFor({ state: 'attached' });
    await paint(a);
    assert.equal(watches[0].commands.length, sent, name + ' cancels the asynchronous mutation');
    assert.deepEqual(historyState(watches[0]).design, beforeRelease.design);
    if (name === 'phase') {
      await a.locator('.selection-action-grid[aria-busy="false"]').waitFor({ state: 'attached' });
      await a
        .locator('#selection-edit-note')
        .filter({ hasText: 'Reset the simulation' })
        .waitFor({ state: 'attached' });
      for (const id of ['duplicate', 'delete', 'paste-selection'])
        assert.equal(await a.locator('#' + id).isDisabled(), true);
      await a.locator('#board').press('ControlOrMeta+d');
      await b.locator('#pause').click();
      await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
      await a.locator('#board').press('Delete');
      await paint(a);
      assert.equal(watches[0].commands.length, sent, 'Run and Pause reject new bulk shortcuts');
      await b.locator('#reset').click();
      await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    }
    if (name === 'connection') {
      faults.offline = false;
      await a.reload();
      await fragmentReady(a, watches[0]);
    }
  }
  await fragmentCopyRace(a, watches[0], source, ids[9]);
}
