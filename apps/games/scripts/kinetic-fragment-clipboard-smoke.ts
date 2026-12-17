import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { fragmentInsert, fragmentShot, fragmentText, selectedFragment } from './kinetic-fragment-support.ts';
import { assertFragmentCentred, resetFragmentPasteView } from './kinetic-fragment-placement-smoke.ts';

export async function fragmentClipboardSmoke(a: Page, b: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('Fragments clipboard: real system clipboard, native copy/paste and text-field isolation');
  const source = selectedFragment(historyState(watches[0]).design, ids);
  await a.bringToFront();
  await selectGroup(a, ids);
  const counts = watches.map((watch) => watch.commands.length);
  await a.locator('#board').press('ControlOrMeta+c');
  await a.locator('#clipboard-status').filter({ hasText: 'Copied 8 parts' }).waitFor({ state: 'attached' });
  const text = await a.evaluate(() => navigator.clipboard.readText());
  assert.deepEqual(JSON.parse(text), JSON.parse(fragmentText(source)));
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    counts,
    'Copy changes no shared revision',
  );
  await b.bringToFront();
  const placement = await resetFragmentPasteView(b);
  const pasted = await fragmentInsert(b, [watches[1], watches[0]], source, () =>
    b.locator('#board').press('ControlOrMeta+v'),
  );
  assertFragmentCentred(pasted.fragment, placement, pasted.before.design);
  await paint(b);
  await fragmentShot(b, 'native-clipboard-paste');
  await historyReverse(b, [watches[1], watches[0]], 'undo', pasted.before.design);
  await historyReverse(b, [watches[1], watches[0]], 'redo', pasted.after.design);
  await historyReverse(b, [watches[1], watches[0]], 'undo', pasted.before.design);
  await a.bringToFront();
  await openPanel(a, 'library');
  const search = a.locator('#parts-search');
  await search.fill('native clipboard text');
  await search.press('ControlOrMeta+a');
  await search.press('ControlOrMeta+c');
  await search.fill('');
  const baseline = watches.map((watch) => watch.commands.length);
  await search.press('ControlOrMeta+v');
  assert.equal(await search.inputValue(), 'native clipboard text');
  await search.press('Delete');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    baseline,
    'Text copy/paste/Delete never edit the scene',
  );
  await search.fill('');
  await openPanel(a, 'inspector');
  const preference = a.getByRole('checkbox', { name: 'Canvas keyboard shortcuts' });
  await preference.uncheck();
  await a.locator('#board').press('ControlOrMeta+d');
  await a.locator('#board').press('ControlOrMeta+v');
  await a.locator('#board').press('Delete');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    baseline,
    'The existing shortcut opt-out guards bulk edits',
  );
  await preference.check();
  return source;
}
