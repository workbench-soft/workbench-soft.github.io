import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedProjectPanel } from '../ui/SharedProjectPanel';
import { SharedProjectStatus } from '../ui/SharedProjectStatus';
import { getEditorStatus } from './editor-status';
import { normalizeEditorStatus } from './editor-status-model';

describe('header without a shared attachment', () => {
  let body: HTMLElement;
  beforeEach(() => {
    const local = <SharedProjectStatus target={new EventTarget()} />;
    body = renderDocument(
      renderToStaticMarkup(
        <header>
          <h1>Paint</h1>
          {local}
        </header>,
      ),
    ).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('leaves the local markup unchanged', () => {
    expect(body.querySelector('header')?.innerHTML).toBe('<h1>Paint</h1>');
  });
});

describe('shared project panel for a viewer', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const state = normalizeEditorStatus({
      projectName: '<Private artwork>',
      role: 'viewer',
      connection: 'connected',
      providerSynced: true,
    });
    const port = { ...getEditorStatus(new EventTarget()), leave: vi.fn(), exportProject: vi.fn() };
    html = renderToStaticMarkup(<SharedProjectPanel state={state} port={port} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('identifies viewer limitations and offers export and an explicit leave action', () => {
    expect(html).toContain('&lt;Private artwork&gt;');
    expect(html).toContain('View only');
    expect(html).toContain('Drawing and changes are disabled');
    expect(html).toContain('Peers are synchronized. A durable server save has not been confirmed.');
    expect(html).toContain('Local shared-project storage is not confirmed.');
    expect(html).toContain('Export project copy');
    expect(html).toContain('Leave shared project');
  });
});

describe('shared project panel with blocked editing', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const state = normalizeEditorStatus({ role: 'editor', error: 'access', pendingOperations: 1 });
    html = renderToStaticMarkup(<SharedProjectPanel state={state} port={getEditorStatus(new EventTarget())} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('announces fixed recovery text rather than transport errors', () => {
    expect(html).toContain('role="alert"');
    expect(html).toContain('Shared editing permission has changed');
    expect(html).toContain('1 local change awaiting server confirmation.');
    expect(html).not.toContain('Server save confirmed');
  });
});
