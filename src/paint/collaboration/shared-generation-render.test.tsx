import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedGenerationRows } from '../ui/SharedGenerationRows';
import { retained, generationRenderPort as port } from './shared-generation-render-fixture';

describe('project versions for a viewer', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedGenerationRows
        items={[retained]}
        port={port()}
        state={{
          mode: 'shared',
          busy: false,
          role: 'viewer',
          documentVersion: 2,
          epoch: 2,
          canReplaceGeneration: true,
        }}
        busy={false}
        act={vi.fn()}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('only allows an export', () => {
    expect(html).toContain('Open previous version for export');
    expect(html).not.toContain('Restore this version');
  });
});

describe('project versions for an editor', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedGenerationRows
        items={[retained]}
        port={port()}
        state={{
          mode: 'shared',
          busy: false,
          role: 'editor',
          documentVersion: 2,
          epoch: 2,
          canReplaceGeneration: true,
        }}
        busy={false}
        act={vi.fn()}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('allows a replacement without a server deletion', () => {
    expect(html).toContain('Restore this version');
    expect(html).not.toContain('Delete server recovery copy');
  });
});

describe('project versions for an owner', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedGenerationRows
        items={[retained]}
        port={port()}
        state={{ mode: 'shared', busy: false, role: 'owner', documentVersion: 2, epoch: 2, canReplaceGeneration: true }}
        busy={false}
        act={vi.fn()}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('offers to retire the copy and asks before it does', () => {
    expect(html).toContain('Delete server recovery copy');
    expect(html).not.toContain('Permanently delete this server copy');
  });
});
