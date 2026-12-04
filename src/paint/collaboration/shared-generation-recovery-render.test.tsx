import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SharedRecoveryRows } from '../ui/SharedRecoveryRows';
import { generationRenderPort as port } from './shared-generation-render-fixture';
import { renderDocument } from '../accessibility-fixture';

describe('explicit generation recovery choices', () => {
  it('is accessible', async () => {
    const document = renderDocument(
      renderToStaticMarkup(
        <SharedRecoveryRows
          port={port()}
          busy={false}
          open={vi.fn()}
          forget={vi.fn()}
          items={[
            {
              id: 'saved',
              projectName: 'Drawing',
              pendingOperations: 2,
              reason: 'generation',
              epoch: 1,
              latestEpoch: 2,
            },
          ]}
        />,
      ),
    );
    await expect(document.body).toBeAccessible();
  });

  it('keeps original and replacement exports separate and suppresses ordinary resume while a replacement exists', () => {
    const capability = {
      ...port(),
      retryGeneration: vi.fn(async () => {}),
      recoverGenerationDraft: vi.fn(async () => {}),
      discardGenerationDraft: vi.fn(async () => {}),
    };
    const render = (retryable: boolean) =>
      renderToStaticMarkup(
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
              generationDraft: { reason: 'resize', retryable },
            },
          ]}
        />,
      );
    expect(render(true)).toContain('Open original copy for export');
    expect(render(true)).toContain('Open replacement draft for export');
    expect(render(true)).toContain('Retry saved replacement');
    expect(render(true)).not.toContain('Reconnect to project');
    expect(render(true)).not.toContain('>Submit saved replacement<');
    expect(render(false)).not.toContain('Retry saved replacement');
    expect(render(false)).toContain('Discard replacement draft');
    expect(capability.retryGeneration).not.toHaveBeenCalled();
  });
  it('keeps stale changes export-only and offers a separate confirmed current-version action', () => {
    const capability = port();
    const output = renderToStaticMarkup(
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
    expect(output).toContain('&lt;Old drawing&gt;');
    expect(output).toContain('Open cached copy for export');
    expect(output).toContain('Open current shared project');
    expect(output).not.toContain('Reconnect and retry');
    expect(output).not.toContain('>Open current version<');
    expect(capability.openCurrent).not.toHaveBeenCalled();
  });
});
