import { describe, expect, it, vi } from 'vitest';
import { temporaryEditorFixture } from './temporary-editor-fixture';
import { documentState } from './editor/document-capture';
import { setAltHeld } from './editor/temporary-tools';
import { createSharedGuardPorts } from './editor/shared-guard-ports';
import { reconcileSharedTool } from './editor/shared-tool-recovery';
import { say } from './editor/tool-settings';

describe('shared access loss during temporary-tool reservations', () => {
  it.each(['success', 'failure'] as const)(
    'selects Hand after commit %s without an input event or projection callback',
    async (outcome) => {
      const f = temporaryEditorFixture();
      const pending = Promise.withResolvers<boolean>();
      f.commands.commit.mockReturnValue(pending.promise);
      setAltHeld(true);
      expect(f.shared.sharedDocumentEdits.begin('result')).toBe(true);
      expect(f.shared.sharedDocumentEdits.finish(documentState(), {})).toBe(true);
      setAltHeld(false);
      f.access.mockImplementation((tool) => ({ allowed: tool === 'hand', reason: 'Access revoked.' }));
      const feedback = outcome === 'failure' ? 'Shared upload failed' : 'Shared result saved.';
      say(feedback);
      const announcements = vi.mocked(say).mock.calls.length;
      createSharedGuardPorts().refresh();
      expect(f.input).toMatchObject({ tool: 'transform', altReturnTool: 'brush', altHeld: false });
      expect(say).toHaveBeenCalledTimes(announcements);
      if (outcome === 'failure') pending.reject(new Error(feedback));
      else pending.resolve(true);
      await vi.waitFor(() => expect(f.shared.sharedDocumentEdits.pending).toBe(false));
      expect(f.input).toMatchObject({ tool: 'hand', altReturnTool: null, altHeld: false });
      expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'hand']);
      expect(f.shared.sharedEditor.flush).toHaveBeenCalledOnce();
      expect(say).toHaveBeenLastCalledWith(feedback);
      expect(say).toHaveBeenCalledTimes(announcements + (outcome === 'failure' ? 1 : 0));
    },
  );

  it('reconciles permission loss when a held result is canceled while Alt remains held', () => {
    const f = temporaryEditorFixture();
    setAltHeld(true);
    f.shared.sharedDocumentEdits.begin('result');
    f.access.mockImplementation((tool) => ({ allowed: tool === 'hand', reason: 'Access revoked.' }));
    createSharedGuardPorts().refresh();
    expect(f.input).toMatchObject({ tool: 'transform', altReturnTool: 'brush', altHeld: true });
    f.shared.sharedDocumentEdits.cancel();
    expect(f.input).toMatchObject({ tool: 'hand', altReturnTool: null, altHeld: false });
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'hand']);
  });

  it('keeps a busy touch return intact until permission recovery can select Hand', () => {
    const f = temporaryEditorFixture();
    setAltHeld(true);
    f.input.touches.set(1, { x: 10, y: 10 });
    setAltHeld(false);
    f.access.mockImplementation((tool) => ({ allowed: tool === 'hand', reason: 'Access revoked.' }));
    expect(reconcileSharedTool()).toBe(false);
    expect(f.input).toMatchObject({ tool: 'transform', altReturnTool: 'brush', altHeld: false });
    f.input.touches.clear();
    expect(reconcileSharedTool()).toBe(true);
    expect(f.input).toMatchObject({ tool: 'hand', altReturnTool: null, altHeld: false });
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'hand']);
  });
});
