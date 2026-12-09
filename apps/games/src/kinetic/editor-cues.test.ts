import { describe, expect, it, vi } from 'vitest';
import type { InspectionNode } from './inspection-chain.ts';
import { markStop, stopCopy } from './inspection-stop.ts';
import { refreshStatus } from './precise-refresh.ts';
import { poseSnapshot } from './precise-model.ts';
import { linkLimitCopy } from './link-limit-copy.ts';
import { isReconnecting, reconnectingLabel } from './reconnecting-copy.ts';
import { paintLocked } from './locked-overlay.ts';
import type { Part } from '../shared/machine.ts';

const node = (id: string, on: boolean, depth: number, feedsId?: string): InspectionNode => ({
  id,
  label: id,
  depth,
  on,
  feedsId,
  reason: '',
});
const langs = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'];

describe('Signal chain stop cause', () => {
  it('marks the farthest LOW part whose inputs are not LOW', () => {
    const chain = markStop([node('lamp', false, 0), node('gate', false, 1, 'lamp'), node('switch', false, 2, 'gate')]);
    expect(chain.filter((n) => n.stop).map((n) => n.id)).toEqual(['switch']);
  });

  it('stops at a LOW gate whose input is HIGH and ignores a HIGH target', () => {
    const chain = markStop([node('lamp', false, 0), node('gate', false, 1, 'lamp'), node('switch', true, 2, 'gate')]);
    expect(chain.find((n) => n.stop)?.id).toBe('gate');
    expect(markStop([node('lamp', true, 0)]).some((n) => n.stop)).toBe(false);
    expect(markStop([])).toEqual([]);
  });
});

describe('Precise entry after a selection change', () => {
  const beam = { id: 'a', kind: 'beam', x: 1, y: 2, a: 0 } as Part;
  it('names the part whose unsubmitted values were dropped', () => {
    const before = poseSnapshot(beam);
    const other = poseSnapshot({ ...beam, id: 'b' });
    expect(refreshStatus(before, other, true, 'en')).toBe(
      'Another part was selected. Unsubmitted values for Platform were discarded.',
    );
    expect(refreshStatus(before, poseSnapshot({ ...beam, x: 9 }), true, 'en')).toBe(
      'Position changed. Unsubmitted values were refreshed.',
    );
    expect(refreshStatus(before, other, false, 'en')).toBe('');
  });
});

describe('Locked fixtures on the canvas', () => {
  it('outlines only locked parts', () => {
    const strokeRect = vi.fn<() => void>();
    const g = new Proxy({ strokeRect } as unknown as CanvasRenderingContext2D, {
      get: (target, key) => (key === 'strokeRect' ? strokeRect : key in target ? undefined : vi.fn<() => void>()),
    });
    const parts = [
      { id: 'challenge-ramp', kind: 'ramp', x: 0, y: 0, a: 0 },
      { id: 'free', kind: 'beam', x: 0, y: 0, a: 0 },
    ] as Part[];
    paintLocked({ g, scale: 1, current: new Map(parts.map((p) => [p.id, p])) });
    expect(strokeRect).toHaveBeenCalledTimes(1);
  });
});

describe('Connection state and limits', () => {
  it('distinguishes reconnecting from offline', () => {
    expect(isReconnecting({ connected: false, retry: 1 })).toBe(true);
    expect(isReconnecting({ connected: false, retry: 0 })).toBe(false);
    expect(isReconnecting({ connected: false, retry: 2, membershipDenied: true })).toBe(false);
    expect(isReconnecting({ connected: true, retry: 2 })).toBe(false);
  });

  it.each(langs)('ships the new labels in %s', (lang) => {
    expect(linkLimitCopy(lang).lang).toBe(lang);
    expect(reconnectingLabel(lang)).toMatch(/…$/);
    expect(stopCopy(lang).label.length).toBeGreaterThan(3);
    const name = refreshStatus(
      poseSnapshot({ id: 'a', kind: 'beam', x: 0, y: 0, a: 0 } as Part),
      poseSnapshot({ id: 'b', kind: 'beam', x: 0, y: 0, a: 0 } as Part),
      true,
      lang,
    );
    expect(name).toContain('Platform');
  });
});
