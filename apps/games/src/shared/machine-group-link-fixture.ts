import type { Blueprint, Kind, Link } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';

function pair(a: Kind, b: Kind, x: number, y: number, type?: Link['type'], length = Math.hypot(x, y)): Blueprint {
  return {
    parts: [part('a', a, 100, 100), part('b', b, 100 + x, 100 + y)],
    links: [{ id: 'connection', from: 'a', to: 'b', length, ...(type ? { type } : {}) }],
  };
}
const named = pair('manualSwitch', 'setResetLatch', 120, 0, 'wire', 0);
named.links[0].targetPort = 'reset';
const reverseRope = pair('ropeAnchor', 'ball', 0, 20, 'rope', 100);
[reverseRope.links[0].from, reverseRope.links[0].to] = ['b', 'a'];
const reverseWeld = pair('rigidMount', 'ball', 30, 0, 'weld');
[reverseWeld.links[0].from, reverseWeld.links[0].to] = ['b', 'a'];

export const GROUP_CONNECTION_CASES: [string, Blueprint][] = [
  ['named wire', named],
  ['spring rest length', pair('softSpring', 'ball', 100, 0, undefined, 240)],
  ['legacy anchor spring', pair('ropeAnchor', 'ball', 0, 100)],
  ['legacy signal spring', pair('switchedWheel', 'ball', 0, 100)],
  ['slack rope', pair('ropeAnchor', 'ball', 0, 20, 'rope', 100)],
  ['reversed slack rope', reverseRope],
  ['gear', pair('gearDrive', 'gearSmall', 56, 0, 'gear')],
  ['belt', pair('pulleyDrive', 'pulleySmall', 140, 0, 'belt')],
  ['rack', pair('rackRail', 'gearPinion', 0, -26, 'rack')],
  ['weld', pair('rigidMount', 'ball', 30, 0, 'weld')],
  ['reversed weld', reverseWeld],
  ['air hose', pair('airCompressor', 'pneumaticPiston', 150, 0, 'hose', 200)],
  [
    'rotated hoist right first',
    {
      parts: [
        part('h', 'liftingBlock', 100, 100, Math.PI / 2),
        part('left', 'ball', 100, 250),
        part('right', 'ball', 100, 350),
      ],
      links: [
        { id: 'r', from: 'h', to: 'right', type: 'hoistRight', length: 202 },
        { id: 'l', from: 'h', to: 'left', type: 'hoistLeft', length: 198 },
      ],
    },
  ],
  [
    'hoist',
    {
      parts: [part('block', 'liftingBlock', 300, 100), part('left', 'ball', 252, 200), part('right', 'ball', 348, 240)],
      links: [
        { id: 'left-cable', from: 'block', to: 'left', type: 'hoistLeft', length: 100 },
        { id: 'right-cable', from: 'block', to: 'right', type: 'hoistRight', length: 140 },
      ],
    },
  ],
];
