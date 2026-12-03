import { describe, expect, it } from 'vitest';
import { deltaFramePoses, framePoses } from '../../worker/machine-frame.ts';
import { bodies, type Blueprint } from './machine.ts';

function scene() {
  const design: Blueprint = {
    parts: [
      { id: 'ball', kind: 'ball', x: 20, y: 40, a: 0 },
      { id: 'steel', kind: 'steel', x: 80, y: 40, a: 0 },
      { id: 'platform', kind: 'beam', x: 100, y: 200, a: 0 },
    ],
    links: [],
  };
  return bodies(design);
}

describe('Kinetic delta pose frames', () => {
  it('omits unchanged poses and retains movements at wire precision', () => {
    const live = scene();
    expect(deltaFramePoses(live, 1)).toEqual(framePoses(live));
    live[0]!.x += 0.01;
    expect(deltaFramePoses(live, 2)).toEqual([]);
    live[0]!.x += 0.1;
    expect(deltaFramePoses(live, 3)).toEqual([['ball', 20.1, 40, 0]]);
    live[1]!.a = 0.01;
    expect(deltaFramePoses(live, 4)).toEqual([['steel', 80, 40, 0.01]]);
  });

  it('sends complete keyframes and isolates reset worlds', () => {
    const live = scene();
    deltaFramePoses(live, 1);
    expect(deltaFramePoses(live, 14)).toEqual([]);
    expect(deltaFramePoses(live, 15)).toEqual(framePoses(live));
    const reset = scene();
    expect(deltaFramePoses(reset, 16)).toEqual(framePoses(reset));
  });

  it('reconstructs full quantized poses by applying incremental messages', () => {
    const live = scene();
    const targets = new Map<string, ReturnType<typeof framePoses>[number]>();
    for (let frame = 1; frame <= 45; frame++) {
      live[0]!.x += 0.3;
      for (const pose of deltaFramePoses(live, frame)) targets.set(pose[0], pose);
      expect([...targets.values()]).toEqual(framePoses(live));
    }
  });
});
