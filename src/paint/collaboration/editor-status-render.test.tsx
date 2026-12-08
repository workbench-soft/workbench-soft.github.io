import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SharedProjectPanel } from '../ui/SharedProjectPanel';
import { SharedProjectStatus } from '../ui/SharedProjectStatus';
import { getEditorStatus } from './editor-status';
import { normalizeEditorStatus } from './editor-status-model';

describe('shared project presentation', () => {
  it('leaves the local header unchanged without a shared attachment', () => {
    expect(renderToStaticMarkup(<SharedProjectStatus target={new EventTarget()} />)).toBe('');
  });

  it('identifies viewer limitations and offers export and an explicit leave action', () => {
    const state = normalizeEditorStatus({
      projectName: '<Private artwork>',
      role: 'viewer',
      connection: 'connected',
      providerSynced: true,
    });
    const port = { ...getEditorStatus(new EventTarget()), leave: vi.fn(), exportProject: vi.fn() };
    const output = renderToStaticMarkup(<SharedProjectPanel state={state} port={port} />);
    expect(output).toContain('&lt;Private artwork&gt;');
    expect(output).toContain('View only');
    expect(output).toContain('Drawing and changes are disabled');
    expect(output).toContain('Peers are synchronized. A durable server save has not been confirmed.');
    expect(output).toContain('Local shared-project storage is not confirmed.');
    expect(output).toContain('Export project copy');
    expect(output).toContain('Leave shared project');
  });

  it('announces blocked editing using fixed recovery text rather than transport errors', () => {
    const state = normalizeEditorStatus({ role: 'editor', error: 'access', pendingOperations: 1 });
    const output = renderToStaticMarkup(<SharedProjectPanel state={state} port={getEditorStatus(new EventTarget())} />);
    expect(output).toContain('role="alert"');
    expect(output).toContain('Shared editing permission has changed');
    expect(output).toContain('1 local change awaiting server confirmation.');
    expect(output).not.toContain('Server save confirmed');
  });
  it('distinguishes the current shared version from the rejected recovery copy and gates deletion', () => {
    const port = getEditorStatus(new EventTarget());
    const current = normalizeEditorStatus({ role: 'editor', error: 'rejected-draft', pendingOperations: 1 });
    const cached = normalizeEditorStatus({ role: 'viewer', error: 'rejected-copy', pendingOperations: 1 });
    const online = renderToStaticMarkup(<SharedProjectPanel state={current} port={port} />);
    expect(online).toContain('Rejected change retained locally.');
    expect(online).toContain('Saved shared projects');
    expect(online).toContain('Export current server version');
    expect(online).not.toContain('Discard rejected change');
    const recovery = renderToStaticMarkup(<SharedProjectPanel state={cached} port={port} />);
    expect(recovery).toContain('This read-only recovery copy contains the rejected change.');
    expect(recovery).toContain('Export project copy');
    expect(recovery).toContain('Discard rejected change');
    expect(recovery).not.toContain('Delete rejected change only');
    expect(recovery).not.toContain('Server save confirmed.');
  });
});
