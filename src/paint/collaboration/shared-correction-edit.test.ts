import { describe, expect, it } from 'vitest';
import { prepareSharedCorrectionEdit } from './shared-correction-edit';
import { correction, first, metadata, removed, room, second } from './shared-correction-document-fixture';

const authority = { role: 'editor' as const, revision: 5 };

function request(layerId = first) {
  return { epoch: 2, expectedRevision: 5, target: { kind: 'layer', layerId }, stack: correction() };
}

describe('Paint P25 guarded shared correction edits', () => {
  it('edits only the selected layer and preserves canonical revision preconditions', () => {
    const base = room();
    const before = { ...metadata(), layers: [{ layerId: second, stack: correction(true) }] };
    const result = prepareSharedCorrectionEdit(base, authority, before, request());
    expect(result.changed).toBe(true);
    expect(result.previous).toBeNull();
    expect(result.conditions).toEqual({ epoch: 2, expectedRevision: 5 });
    expect(result.document.layers).toEqual([
      { layerId: first, stack: correction() },
      ...before.layers,
    ]);
    expect(before.layers).toHaveLength(1);
    const next = prepareSharedCorrectionEdit(base, authority, result.document, request());
    expect(next.changed).toBe(false);
    const removal = prepareSharedCorrectionEdit(base, authority, result.document, { ...request(), stack: null });
    expect(removal.previous).toEqual(correction());
    expect(removal.document).toEqual(before);
  });

  it('rejects viewer, stale revision, old epoch and client-supplied authority', () => {
    const base = room();
    expect(() => prepareSharedCorrectionEdit(base, { ...authority, role: 'viewer' }, metadata(), request())).toThrow(
      'access denied',
    );
    for (const value of [
      { ...request(), expectedRevision: 4 },
      { ...request(), epoch: 1 },
      { ...request(), role: 'owner' },
    ])
      expect(() => prepareSharedCorrectionEdit(base, authority, metadata(), value)).toThrow('revision conflict');
  });

  it('rejects edits to hidden, locked, deleted and missing layers', () => {
    const base = room();
    base.layers[0]!.locked = true;
    base.layers[1]!.visible = false;
    for (const id of [first, second, removed, '0'.repeat(32)])
      expect(() => prepareSharedCorrectionEdit(base, authority, metadata(), request(id))).toThrow('layer is unavailable');
  });

  it('permits non-destructive composition edits even with locked visible layers, without changing layer state', () => {
    const base = room();
    base.layers[0]!.locked = true;
    const before = { ...metadata(), layers: [{ layerId: first, stack: correction(true) }] };
    const composition = { ...request(), target: { kind: 'composition' } };
    const result = prepareSharedCorrectionEdit(base, authority, before, composition);
    expect(result.document.composition).toEqual(correction());
    expect(result.document.layers).toEqual(before.layers);
    expect(base.layers[0]!.locked).toBe(true);
    expect(() =>
      prepareSharedCorrectionEdit(base, authority, before, { ...composition, stack: correction(true) }),
    ).toThrow('masks');
  });
});
