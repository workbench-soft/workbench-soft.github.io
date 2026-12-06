import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { getEditorStatus, publishEditorStatus } from './editor-status';
import { editorConnectionLabel, editorSaveMessage, needsLeaveConfirmation } from './editor-status-model';
import type { EditorStatusPort } from './editor-status-types';

describe('shared editor status publication', () => {
  it('starts hidden, exposes a stable registry port and does not claim storage or durability', () => {
    const target = new EventTarget();
    const port = getEditorStatus(target);
    expect(port.getSnapshot()).toBeNull();
    const receive = vi.fn();
    awaitPaintPort<EditorStatusPort>(target, 'collaboration-status', receive);
    expect(receive).toHaveBeenCalledWith(port);
    publishEditorStatus(target, { role: 'editor' }, { leave: vi.fn(), exportProject: vi.fn() });
    expect(port.getSnapshot()).toEqual({
      projectName: 'Shared project',
      role: 'editor',
      connection: 'offline',
      providerSynced: false,
      localReady: false,
      pendingOperations: 0,
      durable: false,
      error: null,
    });
    expect(getEditorStatus(target)).toBe(port);
  });

  it('keeps provider synchronization separate from a durable server acknowledgement', () => {
    const target = new EventTarget();
    const port = getEditorStatus(target);
    const lease = publishEditorStatus(target, {}, { leave: vi.fn(), exportProject: vi.fn() });
    lease.update({ connection: 'connected', providerSynced: true, localReady: true });
    expect(editorConnectionLabel(port.getSnapshot()!)).toBe('Connected');
    expect(editorSaveMessage(port.getSnapshot()!)).toContain('has not been confirmed');
    expect(needsLeaveConfirmation(port.getSnapshot()!)).toBe(true);
    lease.update({ durable: true });
    expect(editorSaveMessage(port.getSnapshot()!)).toBe('Server save confirmed.');
    expect(needsLeaveConfirmation(port.getSnapshot()!)).toBe(false);
    lease.update({ pendingOperations: 2 });
    expect(port.getSnapshot()?.durable).toBe(false);
    expect(editorSaveMessage(port.getSnapshot()!)).toBe('2 local changes awaiting server confirmation.');
    lease.update({ pendingOperations: 0, providerSynced: true });
    expect(port.getSnapshot()?.durable).toBe(false);
  });
});
