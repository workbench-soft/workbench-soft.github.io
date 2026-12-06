import { describe, expect, it, vi } from 'vitest';
import { bodies } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { machineSoundFrame } from './machine-sound-frame.ts';
import { recordSoundImpact } from './machine-sound-impacts.ts';
import { FrameSender, FRAME_PAYLOAD_BUDGET } from '../../worker/machine-frame-sender.ts';

const outcome = { won: false, progress: [], signals: [] };

describe('Bounded material sound frames', () => {
  it('keeps maximum-length identifiers and all seven events below 1 KiB', () => {
    const live = bodies({
      parts: Array.from({ length: 4 }, (_, i) => part(`${i}`.padEnd(48, 'x'), 'wheel', i * 150, 100)),
      links: [],
    });
    for (const model of live) {
      model.spin = 6;
      recordSoundImpact(live, { id: model.id, material: 'rubber', level: 1 });
    }
    const audio = machineSoundFrame(live);
    expect(audio.impacts).toHaveLength(3);
    expect(audio.loops).toHaveLength(4);
    expect(new TextEncoder().encode(JSON.stringify(audio)).byteLength).toBeLessThan(1024);
    expect(machineSoundFrame(live)).toEqual({ impacts: [], loops: audio.loops });
  });

  it('counts sound bytes against the existing 60 KiB/s sender budget and retains skipped impacts', () => {
    const sender = new FrameSender();
    const live = bodies({ parts: [part('wheel', 'wheel', 100, 100)], links: [] });
    live[0].spin = 3;
    const broadcast = vi.fn<(value: unknown) => void>();
    expect(sender.send(live, outcome, broadcast, 0)).toBe(true);
    const initialBytes = sender.lastPayloadBytes;
    expect(initialBytes).toBe(new TextEncoder().encode(JSON.stringify(broadcast.mock.calls[0][0])).byteLength);
    recordSoundImpact(live, { id: 'wheel', material: 'metal', level: 0.4 });
    expect(sender.send(live, outcome, broadcast, (initialBytes * 1000) / FRAME_PAYLOAD_BUDGET - 0.01)).toBe(false);
    expect(sender.send(live, outcome, broadcast, (initialBytes * 1000) / FRAME_PAYLOAD_BUDGET)).toBe(true);
    expect(broadcast).toHaveBeenLastCalledWith(
      expect.objectContaining({
        audio: {
          impacts: [{ id: 'wheel', material: 'metal', level: 0.4 }],
          loops: [{ id: 'wheel', kind: 'motor', speed: 0.5 }],
        },
      }),
    );
    expect(machineSoundFrame(live).impacts).toEqual([]);
  });
});
