import { describe, expect, it } from 'vitest';
import { part } from './machine-puzzle-builder.ts';
import { applyHistoryPatch } from './machine-history-apply.ts';
import { historyPatch } from './machine-history-patch.ts';
import type { Blueprint } from './machine.ts';

const ropeDesign = (): Blueprint => ({
  parts: [part('anchor', 'ropeAnchor', 100, 100), part('load', 'ball', 100, 120)],
  links: [{ id: 'rope', type: 'rope', from: 'anchor', to: 'load', length: 100 }],
});

describe('Saved rope restoration', () => {
  it('restores the maximum length of a slack rope without treating it as a short new connection', () => {
    const before = ropeDesign(),
      after = { parts: before.parts, links: [] };
    const patch = historyPatch(before, after);
    expect(applyHistoryPatch(after, -1, patch, true)).toEqual({ design: before });
  });

  it('rejects bad saved lengths, stretched poses, self-links and wrong endpoint kinds', () => {
    for (const length of [0, 39, 481, NaN, Infinity]) {
      const before = ropeDesign();
      before.links[0].length = length;
      const after = { parts: before.parts, links: [] };
      expect(applyHistoryPatch(after, -1, historyPatch(before, after), true)).toEqual({ reason: 'limits' });
    }
    for (const kind of ['stretched', 'self-link', 'endpoint'] as const) {
      const before = ropeDesign();
      if (kind === 'stretched') before.parts[1].y = 250;
      if (kind === 'endpoint') before.parts[1].kind = 'beam';
      if (kind === 'self-link') before.links[0].to = 'anchor';
      const after = { parts: before.parts, links: [] };
      expect(applyHistoryPatch(after, -1, historyPatch(before, after), true)).toEqual({ reason: 'limits' });
    }
  });

  it('keeps anchor capacity and duplicate-pair guards when a peer occupies the connection', () => {
    const before = ropeDesign(),
      after: Blueprint = { parts: before.parts, links: [] };
    const patch = historyPatch(before, after);
    const peer = part('peer', 'ball', 200, 100);
    const occupied: Blueprint = {
      parts: [...after.parts, peer],
      links: [{ id: 'peer-rope', from: 'anchor', to: 'peer', type: 'rope', length: 100 }],
    };
    expect(applyHistoryPatch(occupied, -1, patch, true)).toEqual({ reason: 'limits' });
    occupied.links = [{ id: 'peer-spring', from: 'anchor', to: 'load', length: 20 }];
    expect(applyHistoryPatch(occupied, -1, patch, true)).toEqual({ reason: 'limits' });
  });
});
