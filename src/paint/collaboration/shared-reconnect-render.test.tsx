import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedRecoveryRows } from '../ui/SharedRecoveryRows';
import { generationRenderPort as port } from './shared-generation-render-fixture';
import { sharedRoomFixture } from './shared-room-fixture';

describe('recovery of stale changes', () => {
  let body: HTMLElement;
  let html: string;
  let capability: ReturnType<typeof port>;
  beforeEach(() => {
    capability = port();
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={capability}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        items={[
          {
            id: 'saved-draft',
            projectName: '<Old drawing>',
            pendingOperations: 2,
            reason: 'generation',
            epoch: 1,
            latestEpoch: 2,
          },
        ]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('keeps them export-only and offers a separate confirmed current-version action', () => {
    expect(html).toContain('&lt;Old drawing&gt;');
    expect(html).toContain('Open cached copy for export');
    expect(html).toContain('Open current shared project');
    expect(html).not.toContain('Reconnect and retry');
    expect(html).not.toContain('>Open current version<');
    expect(capability.openCurrent).not.toHaveBeenCalled();
  });
});

describe('recovery after a lost network', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={sharedRoomFixture()}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        items={[{ id: 'network-room', projectName: 'Offline room', pendingOperations: 2, reason: 'network' }]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('offers to reconnect', () => {
    expect(html).toContain('Reconnect and retry changes');
  });
});
