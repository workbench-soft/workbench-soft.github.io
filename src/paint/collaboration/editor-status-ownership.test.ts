import { describe, expect, it, vi } from 'vitest';
import { getEditorStatus, publishEditorStatus } from './editor-status';
import { editorConnectionLabel, needsLeaveConfirmation, normalizeEditorStatus } from './editor-status-model';
import type { EditorStatusSnapshot } from './editor-status-types';

describe('shared editor status publication', () => {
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
