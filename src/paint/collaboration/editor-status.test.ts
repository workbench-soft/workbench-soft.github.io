import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { getEditorStatus, publishEditorStatus } from './editor-status';
import {
  editorConnectionLabel,
  editorSaveMessage,
  normalizeEditorStatus,
  needsLeaveConfirmation,
} from './editor-status-model';
import type { EditorStatusPort, EditorStatusSnapshot } from './editor-status-types';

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

  it('notifies only on changes and disposes stale action/state ownership safely', () => {
    const target = new EventTarget();
    const port = getEditorStatus(target);
    const notify = vi.fn();
    const stop = port.subscribe(notify);
    const actions = { leave: vi.fn(), exportProject: vi.fn() };
    const lease = publishEditorStatus(target, { role: 'owner' }, actions);
    lease.update({ role: 'owner' });
    expect(notify).toHaveBeenCalledTimes(1);
    port.exportProject();
    port.leave();
    expect(actions.exportProject).toHaveBeenCalledOnce();
    expect(actions.leave).toHaveBeenCalledOnce();
    expect(() => publishEditorStatus(target, {}, actions)).toThrow('already attached');
    lease.dispose();
    lease.dispose();
    expect(notify).toHaveBeenCalledTimes(2);
    expect(port.getSnapshot()).toBeNull();
    port.leave();
    expect(actions.leave).toHaveBeenCalledOnce();
    stop();
    publishEditorStatus(target, { projectName: 'Second project' }, actions);
    lease.update({ projectName: 'Stale project' });
    lease.dispose();
    expect(port.getSnapshot()?.projectName).toBe('Second project');
    expect(notify).toHaveBeenCalledTimes(2);
  });

  it('publishes an immutable allowlist of metadata and rejects invalid transport facts', () => {
    const state = normalizeEditorStatus({
      projectName: '  Artwork  ',
      token: 'secret',
      roomUrl: 'https://room/#secret',
    } as Partial<EditorStatusSnapshot>);
    expect(Object.isFrozen(state)).toBe(true);
    expect(state.projectName).toBe('Artwork');
    expect(JSON.stringify(state)).not.toContain('secret');
    for (const patch of [
      { role: 'admin' },
      { pendingOperations: -1 },
      { pendingOperations: 0.5 },
      { projectName: 'x'.repeat(121) },
      { durable: 'true' },
      { error: 'https://room/#secret' },
    ]) {
      expect(() => normalizeEditorStatus(patch as Partial<EditorStatusSnapshot>)).toThrow();
    }
    const failed = normalizeEditorStatus({ durable: true, error: 'conflict' });
    expect(failed.durable).toBe(false);
    expect(editorConnectionLabel(failed)).toBe('Needs attention');
    expect(needsLeaveConfirmation(failed)).toBe(true);
  });
});
