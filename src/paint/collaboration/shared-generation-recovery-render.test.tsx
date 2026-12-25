import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedRecoveryRows } from '../ui/SharedRecoveryRows';
import { generationRenderPort as port } from './shared-generation-render-fixture';

const draftPort = () => ({
  ...port(),
  retryGeneration: vi.fn(async () => {}),
  recoverGenerationDraft: vi.fn(async () => {}),
  discardGenerationDraft: vi.fn(async () => {}),
});

describe('recovery of a retryable replacement draft', () => {
  let body: HTMLElement;
  let html: string;
  let capability: ReturnType<typeof draftPort>;
  beforeEach(() => {
    capability = draftPort();
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={capability}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        discard={vi.fn()}
        items={[
          {
            id: 'candidate',
            projectName: 'Pending resize',
            pendingOperations: 0,
            generationDraft: { reason: 'resize', retryable: true },
          },
        ]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('keeps original and replacement exports separate and suppresses ordinary resume', () => {
    expect(html).toContain('Open original copy for export');
    expect(html).toContain('Open replacement draft for export');
    expect(html).toContain('Retry saved replacement');
    expect(html).not.toContain('Reconnect to project');
    expect(html).not.toContain('>Submit saved replacement<');
    expect(capability.retryGeneration).not.toHaveBeenCalled();
  });
});

describe('recovery of a replacement draft that can not be retried', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRecoveryRows
        port={draftPort()}
        busy={false}
        open={vi.fn()}
        forget={vi.fn()}
        discard={vi.fn()}
        items={[
          {
            id: 'candidate',
            projectName: 'Pending resize',
            pendingOperations: 0,
            generationDraft: { reason: 'resize', retryable: false },
          },
        ]}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('only offers to discard it', () => {
    expect(html).not.toContain('Retry saved replacement');
    expect(html).toContain('Discard replacement draft');
  });
});
