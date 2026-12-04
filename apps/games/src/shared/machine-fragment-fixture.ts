import type { Blueprint } from './machine.ts';
import type { InsertFragment } from './machine-fragment-command.ts';
import { extractFragment, remapFragment } from './machine-fragment.ts';

export const fragmentId = (n: number) => '00000000-0000-4000-8000-' + n.toString(16).padStart(12, '0');
export const fragmentIds =
  (start = 1000) =>
  () =>
    fragmentId(start++);

export function fragmentDesign(): Blueprint {
  return {
    parts: [
      { id: 'source', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: true },
      { id: 'reset', kind: 'manualSwitch', x: 100, y: 180, a: 0, switchOn: false },
      { id: 'latch', kind: 'setResetLatch', x: 260, y: 140, a: 0 },
      { id: 'clutch', kind: 'lightFrictionClutch', x: 400, y: 100, a: 0.3, clutchTorque: 7.5 },
      { id: 'ball-a', kind: 'ball', x: 400, y: 240, a: 0.7 },
      { id: 'ball-b', kind: 'ball', x: 480, y: 240, a: 0.2 },
      { id: 'outside', kind: 'ball', x: 570, y: 240, a: 0 },
    ],
    links: [
      { id: 'set', from: 'source', to: 'latch', type: 'wire', targetPort: 'set', length: 0 },
      { id: 'reset-wire', from: 'reset', to: 'latch', type: 'wire', targetPort: 'reset', length: 17.25 },
      { id: 'spring', from: 'ball-a', to: 'ball-b', length: 123.75 },
      { id: 'external', from: 'ball-b', to: 'outside', length: 90 },
    ],
  };
}

export function fragmentSelection() {
  const design = fragmentDesign();
  return extractFragment(
    design,
    design.parts.slice(0, 6).map((part) => part.id),
  )!;
}

export function fragmentInsert(start = 1000): InsertFragment {
  return { t: 'insert-fragment', fragment: remapFragment(fragmentSelection().fragment, 24, 24, fragmentIds(start))! };
}
