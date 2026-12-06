import { afterEach, describe, expect, it, vi } from 'vitest';
import { temporaryEditorFixture } from './temporary-editor-fixture';
import { initializeSharedSource } from './editor/shared-source';
import { setAltHeld } from './editor/temporary-tools';
import { createSharedGuardPorts } from './editor/shared-guard-ports';
import { reconcileSharedTool } from './editor/shared-tool-recovery';
import { say } from './editor/tool-settings';
import { getPaintPort } from '../../public/paint/modules/paint-port-registry.js';
import type { ShareSourcePort } from './collaboration/share-source-types';

afterEach(() => vi.unstubAllGlobals());

describe('temporary tool recovery when a shared hold ends', () => {
  it.each(['permitted', 'revoked'] as const)('recovers %s input from the actual hold release callback', (access) => {
    const f = temporaryEditorFixture();
    const target = new EventTarget();
    vi.stubGlobal('document', target);
    Object.assign(f.shared.sharedEditor, { port: { busy: () => false } });
    initializeSharedSource();
    const source = getPaintPort(target, 'sharing-source') as ShareSourcePort;
    setAltHeld(true);
    const release = source.hold!();
    setAltHeld(false);
    if (access === 'revoked')
      f.access.mockImplementation((tool) => ({ allowed: tool === 'hand', reason: 'Access revoked.' }));
    say('Keep this recovery message.');
    const announcements = vi.mocked(say).mock.calls.length;
    createSharedGuardPorts().refresh();
    expect(f.input).toMatchObject({ tool: 'transform', altReturnTool: 'brush', altHeld: false });
    release();
    const tool = access === 'revoked' ? 'hand' : 'brush';
    expect(f.input).toMatchObject({ tool, altReturnTool: null, altHeld: false });
    expect(f.shared.sharedEditor.flush).toHaveBeenCalledOnce();
    expect(say).toHaveBeenCalledTimes(announcements);
    expect(say).toHaveBeenLastCalledWith('Keep this recovery message.');
    release();
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', tool]);
    expect(f.shared.sharedEditor.flush).toHaveBeenCalledOnce();
  });

  it('does not recursively recover tools through a synchronous palette subscriber', () => {
    const f = temporaryEditorFixture();
    setAltHeld(true);
    f.access.mockImplementation((tool) => ({ allowed: tool === 'hand', reason: 'Access revoked.' }));
    f.palette.mockImplementationOnce(() => expect(reconcileSharedTool()).toBe(false));
    expect(reconcileSharedTool()).toBe(true);
    expect(f.input).toMatchObject({ tool: 'hand', altReturnTool: null, altHeld: false });
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'hand']);
  });
});
