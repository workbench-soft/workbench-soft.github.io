import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedProjectPanel } from '../ui/SharedProjectPanel';
import { getEditorStatus } from './editor-status';
import { normalizeEditorStatus } from './editor-status-model';

describe('current shared version beside a rejected change', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const state = normalizeEditorStatus({ role: 'editor', error: 'rejected-draft', pendingOperations: 1 });
    html = renderToStaticMarkup(<SharedProjectPanel state={state} port={getEditorStatus(new EventTarget())} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('keeps the rejected change and offers no deletion', () => {
    expect(html).toContain('Rejected change retained locally.');
    expect(html).toContain('Saved shared projects');
    expect(html).toContain('Export current server version');
    expect(html).not.toContain('Discard rejected change');
  });
});

describe('rejected recovery copy', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    const state = normalizeEditorStatus({ role: 'viewer', error: 'rejected-copy', pendingOperations: 1 });
    html = renderToStaticMarkup(<SharedProjectPanel state={state} port={getEditorStatus(new EventTarget())} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('is read-only and gates deletion', () => {
    expect(html).toContain('This read-only recovery copy contains the rejected change.');
    expect(html).toContain('Export project copy');
    expect(html).toContain('Discard rejected change');
    expect(html).not.toContain('Delete rejected change only');
    expect(html).not.toContain('Server save confirmed.');
  });
});
