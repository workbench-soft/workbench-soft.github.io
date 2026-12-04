import { describe, expect, it } from 'vitest';
import { temporaryEditorFixture } from './temporary-editor-fixture';
import { setAltHeld, syncTemporaryTool } from './editor/temporary-tools';
import { createSharedGuardPorts } from './editor/shared-guard-ports';

describe('temporary tool shared reservation and access boundaries', () => {
  it('does not enter the temporary tool during synchronous shared begin reentry', () => {
    const f = temporaryEditorFixture();
    f.commands.begin.mockImplementation(() => {
      expect(f.shared.sharedDocumentEdits.starting).toBe(true);
      setAltHeld(true);
      expect(f.input.tool).toBe('brush');
      expect(f.input.altReturnTool).toBeNull();
      return { id: Symbol() };
    });
    expect(f.shared.sharedDocumentEdits.begin('result')).toBe(true);
    expect(syncTemporaryTool()).toBe(false);
    expect(f.input.tool).toBe('brush');
    f.shared.sharedDocumentEdits.cancel();
    expect(f.input.tool).toBe('transform');
    expect(f.input.altReturnTool).toBe('brush');
    setAltHeld(false);
    expect(f.input.tool).toBe('brush');
  });

  it('waits for a held result ticket to be released before applying a held Alt request', () => {
    const f = temporaryEditorFixture();
    f.shared.sharedDocumentEdits.begin('result');
    setAltHeld(true);
    expect(f.input.tool).toBe('brush');
    expect(f.input.altReturnTool).toBeNull();
    expect(f.palette).not.toHaveBeenCalled();
    f.shared.sharedDocumentEdits.cancel();
    expect(f.input.tool).toBe('transform');
    expect(f.input.altReturnTool).toBe('brush');
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform']);
  });

  it('retries refused entry on shared-access refresh while Alt remains held', () => {
    const f = temporaryEditorFixture();
    f.access.mockImplementation((tool) => ({ allowed: tool !== 'transform', reason: 'Unavailable' }));
    setAltHeld(true);
    expect(f.input.altReturnTool).toBeNull();
    f.access.mockReturnValue({ allowed: true, reason: null });
    createSharedGuardPorts().refresh();
    expect(f.input.tool).toBe('transform');
    expect(f.input.altReturnTool).toBe('brush');
  });

  it('clears the temporary return and falls back to Hand after permissions are revoked', () => {
    const f = temporaryEditorFixture();
    setAltHeld(true);
    f.access.mockImplementation((tool) => ({ allowed: tool === 'hand', reason: 'Read-only project' }));
    createSharedGuardPorts().refresh();
    expect(f.input.tool).toBe('hand');
    expect(f.input.altHeld).toBe(false);
    expect(f.input.altReturnTool).toBeNull();
    expect(syncTemporaryTool()).toBe(false);
  });
});
