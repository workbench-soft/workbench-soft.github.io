import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Kind } from '../src/shared/machine.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import {
  emptyFragmentWorkshop,
  fragmentLink,
  fragmentPlace,
  fragmentSetting,
} from './kinetic-fragment-fixture-support.ts';
import { selectedFragment } from './kinetic-fragment-support.ts';

export async function fragmentFixture(page: Page, watches: HistoryWatch[]) {
  await emptyFragmentWorkshop(page, watches);
  const kinds: [Kind, number, number][] = [
    ['gearDrive', 240, 180],
    ['gearSmall', 296, 180],
    ['softSpring', 400, 180],
    ['ball', 400, 300],
    ['manualSwitch', 560, 180],
    ['manualButton', 560, 300],
    ['setResetLatch', 660, 240],
    ['adjustableTimer', 760, 240],
    ['switchedFan', 860, 240],
    ['ball', 400, 420],
  ];
  const ids: string[] = [];
  for (const [kind, x, y] of kinds) ids.push(await fragmentPlace(page, watches, kind, x, y));
  for (const [index, field, value] of [
    [0, 0, '2'],
    [2, 0, '4'],
    [2, 1, '0.7'],
    [4, 0, '1'],
    [7, 0, '13'],
  ] as const)
    await fragmentSetting(page, watches, ids[index], field, value);
  await fragmentLink(page, watches, ids[0], ids[1]);
  await fragmentLink(page, watches, ids[2], ids[3]);
  await fragmentLink(page, watches, ids[4], ids[6], 'SET');
  await fragmentLink(page, watches, ids[5], ids[6], 'RESET');
  await fragmentLink(page, watches, ids[6], ids[7]);
  await fragmentLink(page, watches, ids[7], ids[8]);
  await fragmentLink(page, watches, ids[3], ids[9]);
  await historyNudge(page, watches, ids[3], 'right');
  const design = historyState(watches[0]).design;
  const selected = ids.slice(0, 8);
  const fragment = selectedFragment(design, selected);
  assert.equal(fragment.links.length, 5);
  assert.equal(design.links.length - fragment.links.length, 2, 'Two external connections exercise omission');
  const spring = fragment.links.find((link) => !link.type)!;
  const a = fragment.parts.find((part) => part.id === spring.from)!;
  const b = fragment.parts.find((part) => part.id === spring.to)!;
  assert.notEqual(spring.length, Math.hypot(a.x - b.x, a.y - b.y), 'Stored rest length differs from current geometry');
  return { ids, selected, fragment };
}
