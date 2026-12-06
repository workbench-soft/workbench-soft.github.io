import { describe, expect, it, vi } from 'vitest';
import { FrameSender } from '../../worker/machine-frame-sender.ts';
import { bodies, type Blueprint } from './machine.ts';

const outcome = { won: false, progress: [], signals: [] };

function heavyScene() {
  const design: Blueprint = {
    parts: Array.from({ length: 240 }, (_, i) => ({
      id: ('bench-' + i).padEnd(48, 'x'),
      kind: 'steel',
      x: i * 10,
      y: 100,
      a: 0,
    })),
    links: [],
  };
  return bodies(design);
}

describe('Kinetic adaptive frame sender', () => {
  it('retains movements during skipped sends and emits immediately for a fresh world', () => {
    const sender = new FrameSender();
    const broadcast = vi.fn<(value: unknown) => void>();
    const live = heavyScene();
    expect(sender.send(live, outcome, broadcast, 0)).toBe(true);
    live[0]!.x = 500;
    expect(sender.send(live, outcome, broadcast, 67)).toBe(false);
    live[1]!.y = 250;
    expect(sender.send(live, outcome, broadcast, 134)).toBe(false);
    expect(sender.send(live, outcome, broadcast, 334)).toBe(true);
    expect(broadcast).toHaveBeenLastCalledWith(
      expect.objectContaining({
        live: [
          [live[0]!.id, 500, 100, 0],
          [live[1]!.id, 10, 250, 0],
        ],
      }),
    );
    expect(sender.send(heavyScene(), outcome, broadcast, 335)).toBe(true);
  });
});
