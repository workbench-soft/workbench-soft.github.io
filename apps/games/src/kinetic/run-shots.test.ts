import { expect, it } from 'vitest';
import { spatialPoseTail } from '../shared/machine-space-frame.ts';
import type { Body, Part } from '../shared/machine.ts';
import { adoptShots } from './run-shots.ts';
import type { EditorState } from './state.ts';

it('adds the shot of a cannon at its depth from the first frame that carries it', () => {
  const cannon: Part = { id: 'c', kind: 'cannon', x: 0, y: 0, z: 0, a: 0 };
  const s = { current: new Map([['c', cannon]]), targets: new Map([['c', cannon]]) } as unknown as EditorState;
  const shot = { id: 'c-shot', kind: 'steel', x: 60, y: -10, z: 30, a: 0, q: [0, 0, 0, 1] } as unknown as Body;
  adoptShots(s, [['c-shot', shot.x, shot.y, 0, ...spatialPoseTail(shot)]]);
  expect(s.current.get('c-shot')).toMatchObject({ kind: 'steel', x: 60, y: -10, z: 30 });
  expect(s.targets.get('c-shot')).toMatchObject({ kind: 'steel', z: 30 });
});
