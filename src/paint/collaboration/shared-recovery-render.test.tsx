import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedRecoveryRows } from '../ui/SharedRecoveryRows';
import { sharedRoomFixture } from './shared-room-fixture';

function expectExportOnly(output: string) {
  expect(output).toContain('&lt;Private&gt;');
  expect(output).toContain('Open cached copy for export');
  expect(output).not.toContain('Reconnect and retry changes');
  expect(output).toContain('Forget local shared project');
  expect(output).not.toContain('Delete local copy and pending changes');
}

describe('recovery after a lost access', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={sharedRoomFixture()}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        items={[{ id: 'opaque-id', projectName: '<Private>', pendingOperations: 2, reason: 'access' }]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('is export-only with explicit local deletion', () => {
    expectExportOnly(html);
  });
});

describe('recovery after a lost storage', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={sharedRoomFixture()}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        items={[{ id: 'opaque-id', projectName: '<Private>', pendingOperations: 2, reason: 'storage' }]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('is export-only with explicit local deletion', () => {
    expectExportOnly(html);
  });
});

describe('recovery after a lost commit', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={sharedRoomFixture()}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        items={[{ id: 'opaque-id', projectName: '<Private>', pendingOperations: 2, reason: 'commit' }]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('is export-only with explicit local deletion', () => {
    expectExportOnly(html);
  });
});
