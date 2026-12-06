import type { Page } from 'playwright';
import type { Kind } from '../src/shared/machine.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { emptyFragmentWorkshop, fragmentPlace } from './kinetic-fragment-fixture-support.ts';

export async function portFixture(page: Page, watches: HistoryWatch[]) {
  await emptyFragmentWorkshop(page, watches);
  const specs: [string, Kind, number, number][] = [
    ['source', 'manualSwitch', 240, 160],
    ['peer', 'manualSwitch', 240, 280],
    ['third', 'manualSwitch', 240, 400],
    ['latch', 'setResetLatch', 480, 220],
    ['gear', 'gearSmall', 700, 200],
    ['pinion', 'gearSmall', 758, 200],
    ['hoist', 'liftingBlock', 1000, 160],
    ['left', 'ball', 952, 300],
    ['right', 'ball', 1048, 300],
    ['air', 'airCompressor', 1280, 200],
    ['piston', 'pneumaticPiston', 1460, 200],
    ['gate', 'notGate', 480, 400],
  ];
  const ids: Record<string, string> = {};
  for (const [name, kind, x, y] of specs) ids[name] = await fragmentPlace(page, watches, kind, x, y);
  return ids;
}

export type PortFixture = Awaited<ReturnType<typeof portFixture>>;
