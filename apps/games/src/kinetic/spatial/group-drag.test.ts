import { describe, expect, it } from 'vitest';
import { SPATIAL_TRANSLATE_CAPABILITY } from '../../shared/machine-translate.ts';
import { groupState } from '../group-test-support.ts';
import { selectOnly } from '../selection-state.ts';
import { captureSpatialGroup, previewSpatialGroup, spatialPreviewParts } from './group-drag.ts';
import { finishSpatialPointer } from './pointer-motion.ts';
import { spatialSession } from './session.ts';

function dragging(sent = true) {
  const s = groupState(sent);
  s.design.space = 'spatial';
  const editCapabilities = ['translate-parts', SPATIAL_TRANSLATE_CAPABILITY];
  s.revision = { rev: 5, editProtocol: 1, editCapabilities };
  const base = s.design.parts[0];
  const drag = captureSpatialGroup(s, { mode: 'move', pointer: 1, base, grab: [0, 0, 0], moved: false })!;
  spatialSession(s).drag = drag;
  previewSpatialGroup(s, drag, { ...base, z: 48 });
  return { s, drag };
}

describe('Atomic spatial group pointer preview', () => {
  it('previews every member without mutating authoritative poses, then sends one depth delta', () => {
    const { s } = dragging();
    expect([...spatialPreviewParts(s)].map((p) => p.z)).toEqual([48, 48, undefined]);
    expect([...s.current.values()].map((p) => p.z)).toEqual([undefined, undefined, undefined]);
    finishSpatialPointer(s, true);
    expect(s.send).toHaveBeenCalledTimes(1);
    expect(s.send).toHaveBeenCalledWith({
      t: 'translate-parts',
      bases: s.design.parts.slice(0, 2),
      dx: 0,
      dy: 0,
      dz: 48,
    });
    expect(spatialSession(s).drag).toBeNull();
    expect([...spatialPreviewParts(s)]).toEqual([...s.current.values()]);
  });

  it('keeps the last valid depth when a member would penetrate another part', () => {
    const { s, drag } = dragging();
    s.design.parts.push({ id: 'obstacle', kind: 'crate', x: drag.base.x, y: drag.base.y, z: 200, a: 0 });
    previewSpatialGroup(s, drag, { ...drag.base, z: 200 });
    expect([...spatialPreviewParts(s)][0].z).toBe(48);
  });

  it('cancels without restoring an old pose over a peer update', () => {
    const { s } = dragging();
    const changed = { ...s.design.parts[0], z: 300 };
    s.design.parts[0] = changed;
    s.current.set(changed.id, changed);
    s.revision = { ...s.revision!, rev: 6 };
    expect([...spatialPreviewParts(s)][0]).toBe(changed);
    finishSpatialPointer(s, true);
    expect(s.current.get(changed.id)).toBe(changed);
    expect(s.send).not.toHaveBeenCalled();
  });

  const cancellations = ['touch-cancel', 'view', 'selection', 'running', 'disconnect'] as const;
  it.each(cancellations)('discards the entire preview on %s', (cause) => {
    const { s } = dragging();
    const session = spatialSession(s);
    if (cause === 'view') session.view = session.view === 'top' ? 'front' : 'top';
    if (cause === 'selection') selectOnly(s, 'a');
    if (cause === 'running') s.running = true;
    if (cause === 'disconnect') s.connected = false;
    finishSpatialPointer(s, cause !== 'touch-cancel');
    expect(s.send).not.toHaveBeenCalled();
    expect(spatialSession(s).drag).toBeNull();
    expect([...spatialPreviewParts(s)]).toEqual([...s.current.values()]);
  });

  it('does not preserve a preview after the send is refused', () => {
    const { s } = dragging(false);
    finishSpatialPointer(s, true);
    expect(s.send).toHaveBeenCalledTimes(1);
    expect([...spatialPreviewParts(s)]).toEqual([...s.current.values()]);
  });
});
