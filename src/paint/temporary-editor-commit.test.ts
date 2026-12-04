import { describe, expect, it, vi } from 'vitest';
import { temporaryEditorFixture } from './temporary-editor-fixture';
import { documentState } from './editor/document-capture';
import { setAltHeld, syncTemporaryTool } from './editor/temporary-tools';
import { say } from './editor/tool-settings';

describe('temporary tool after the actual shared commit callback', () => {
  it('preserves failure feedback when an automatic return is still denied', () => {
    const f = temporaryEditorFixture();
    setAltHeld(true);
    f.shared.sharedHold = true;
    setAltHeld(false);
    f.shared.sharedHold = false;
    f.access.mockReturnValue({ allowed: false, reason: 'Read-only project.' });
    say('Shared upload failed');
    const announcements = vi.mocked(say).mock.calls.length;
    expect(syncTemporaryTool(false)).toBe(false);
    expect(f.input.altReturnTool).toBe('brush');
    expect(say).toHaveBeenCalledTimes(announcements);
    expect(say).toHaveBeenLastCalledWith('Shared upload failed');
  });

  it.each(['success', 'failure'] as const)(
    'restores the selected tool after commit %s without input',
    async (outcome) => {
      const f = temporaryEditorFixture();
      const pending = Promise.withResolvers<boolean>();
      f.commands.commit.mockReturnValue(pending.promise);
      setAltHeld(true);
      expect(f.shared.sharedDocumentEdits.begin('result')).toBe(true);
      expect(f.shared.sharedDocumentEdits.finish(documentState(), {})).toBe(true);
      expect(f.shared.sharedDocumentEdits.committing).toBe(true);
      setAltHeld(false);
      expect(f.input.tool).toBe('transform');
      expect(f.input.altReturnTool).toBe('brush');
      if (outcome === 'success') say('Shared result saved.');
      const announcements = vi.mocked(say).mock.calls.length;
      if (outcome === 'success') pending.resolve(true);
      else pending.reject(new Error('Shared upload failed'));
      await vi.waitFor(() => expect(f.shared.sharedDocumentEdits.committing).toBe(false));
      expect(f.input.tool).toBe('brush');
      expect(f.input.altReturnTool).toBeNull();
      expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'brush']);
      expect(f.commands.commit).toHaveBeenCalledOnce();
      expect(say).toHaveBeenLastCalledWith(outcome === 'success' ? 'Shared result saved.' : 'Shared upload failed');
      expect(say).toHaveBeenCalledTimes(announcements + (outcome === 'failure' ? 1 : 0));
    },
  );
});
