import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedGenerationPanel } from '../ui/SharedGenerationPanel';
import { SharedRoomButtons } from '../ui/SharedRoomButtons';
import { generationRenderPort as port } from './shared-generation-render-fixture';

describe('project versions panel before a coordinator checkpoint', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedGenerationPanel
        port={port()}
        state={{ mode: 'shared', busy: false, role: 'owner', documentVersion: 2, epoch: 2 }}
        busy={false}
        close={vi.fn()}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('requires an affirmative coordinator checkpoint gate', () => {
    expect(html).toMatch(/<button[^>]* disabled=""[^>]*><span[^>]*>Save a checkpoint/);
    expect(html).toContain('Only the previous server version is retained');
  });
});

describe('room buttons of a version 1 room', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRoomButtons
        port={port()}
        busy={false}
        dialog={null}
        open={vi.fn()}
        reconnect={vi.fn()}
        state={{ mode: 'shared', busy: false, role: 'owner', documentVersion: 1, epoch: 2 }}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('hides the version UI', () => {
    expect(html).not.toContain('Project versions');
  });
});

describe('room buttons of a version 2 room', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRoomButtons
        port={port()}
        busy={false}
        dialog={null}
        open={vi.fn()}
        reconnect={vi.fn()}
        state={{ mode: 'shared', busy: false, role: 'owner', documentVersion: 2, epoch: 2 }}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('shows the version UI', () => {
    expect(html).toContain('Project versions');
  });
});
