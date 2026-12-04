import { describe, expect, it } from 'vitest';
import { selectionActionModel } from './selection-action-model.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { WORLD, LIMIT } from '../shared/machine.ts';
import type { SaveStatus } from './save-status.ts';

describe('Selection command availability', () => {
  it('offers atomic edits and explains internal versus external connections', () => {
    const s = selectionActionState();
    s.design.links.push({ id: 'external', from: 'b', to: 'c', length: 100 });
    expect(selectionActionModel(s, 'saved')).toMatchObject({ copy: true, paste: true, duplicate: true, delete: true });
    expect(selectionActionModel(s, 'saved').copyNote).toContain('1 connection to other parts');
    expect(selectionActionModel(s, 'saved').copyNote).toContain('1 connection inside the selection');
  });
  it('keeps read-only Copy available offline and to viewers, while refusing mutations', () => {
    const s = selectionActionState();
    for (const mutate of [
      () => {
        s.connected = false;
      },
      () => {
        s.connected = true;
        s.member!.role = 'viewer';
      },
    ]) {
      mutate();
      expect(selectionActionModel(s, 'saved')).toMatchObject({
        copy: true,
        paste: false,
        duplicate: false,
        delete: false,
      });
    }
  });
  it('requires Edit, advertised capability, idle storage and an unlocked complete selection', () => {
    const s = selectionActionState();
    for (const status of [undefined, 'loading', 'waiting', 'saving', 'error'] as const)
      expect(selectionActionModel(s, status).delete).toBe(false);
    s.phase = 'paused';
    expect(selectionActionModel(s, 'saved').editReason).toContain('Reset');
    s.phase = 'edit';
    s.revision!.editCapabilities = [];
    expect(selectionActionModel(s, 'saved').duplicate).toBe(false);
    s.selected = 'challenge-floor';
    s.selectedIds.clear();
    s.selectedIds.add('challenge-floor');
    expect(selectionActionModel(s, 'saved').copy).toBe(false);
    expect(selectionActionModel(selectionActionState(), 'saved', true).paste).toBe(false);
  });
  it('keeps bounded group duplication available and refuses an over-capacity whole group', () => {
    const s = selectionActionState();
    s.design.parts[0].x = WORLD - 66;
    s.design.parts[1].x = WORLD - 10;
    expect(selectionActionModel(s, 'saved').duplicate).toBe(true);
    s.design.parts[0].x = 100;
    s.design.parts[1].x = 156;
    for (let i = s.design.parts.length; i < LIMIT - 1; i++)
      s.design.parts.push({ id: `extra-${i}`, kind: 'ball', x: 0, y: 0, a: 0 });
    expect(selectionActionModel(s, 'saved').duplicate).toBe(false);
    expect(selectionActionModel(s, 'saved').delete).toBe(true);
  });
  it('allows an idle local project without room membership or a room protocol', () => {
    const s = selectionActionState();
    s.localSend = () => true;
    s.member = undefined;
    s.revision = { rev: 3, editProtocol: 0 };
    expect(selectionActionModel(s, 'local-saved')).toMatchObject({ paste: true, duplicate: true, delete: true });
    for (const status of ['local-saving', 'local-error', 'local-conflict', 'local-unavailable'] as SaveStatus[])
      expect(selectionActionModel(s, status)).toMatchObject({
        copy: true,
        paste: false,
        duplicate: false,
        delete: false,
      });
  });
});
