import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SharedGenerationRows } from '../ui/SharedGenerationRows';
import { SharedGenerationPanel } from '../ui/SharedGenerationPanel';
import { SharedRecoveryRows } from '../ui/SharedRecoveryRows';
import { SharedRoomButtons } from '../ui/SharedRoomButtons';
import { sharedRoomFixture } from './shared-room-fixture';

const retained = {
  epoch: 1,
  revision: 1,
  expiresAt: 2000000000000,
  reason: 'resize' as const,
  width: 600,
  height: 400,
  layers: 3,
};
const port = () => ({
  ...sharedRoomFixture(),
  checkpoint: vi.fn(async () => {}),
  openCurrent: vi.fn(async () => {}),
  generations: vi.fn(async () => ({ epoch: 2, revision: 2, retained: [retained] })),
  recoverGeneration: vi.fn(async () => {}),
  restoreGeneration: vi.fn(async () => {}),
  retireGeneration: vi.fn(async () => {}),
});

describe('explicit shared generation choices', () => {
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
  it('limits replacement and retirement controls to authorized roles', () => {
    const capability = port();
    const render = (role: 'owner' | 'editor' | 'viewer') =>
      renderToStaticMarkup(
        <SharedGenerationRows
          items={[retained]}
          port={capability}
          state={{ mode: 'shared', busy: false, role, documentVersion: 2, epoch: 2, canReplaceGeneration: true }}
          busy={false}
          act={vi.fn()}
        />,
      );
    expect(render('viewer')).toContain('Open previous version for export');
    expect(render('viewer')).not.toContain('Restore this version');
    expect(render('editor')).toContain('Restore this version');
    expect(render('editor')).not.toContain('Delete server recovery copy');
    expect(render('owner')).toContain('Delete server recovery copy');
    expect(render('owner')).not.toContain('Permanently delete this server copy');
  });
  it('requires an affirmative coordinator checkpoint gate and hides version UI for v1 rooms', () => {
    const capability = port();
    const state = {
      mode: 'shared' as const,
      busy: false,
      role: 'owner' as const,
      documentVersion: 2 as const,
      epoch: 2,
    };
    const output = renderToStaticMarkup(
      <SharedGenerationPanel port={capability} state={state} busy={false} close={vi.fn()} />,
    );
    expect(output).toContain('disabled="">Save a checkpoint');
    expect(output).toContain('Only the previous server version is retained');
    const props = { port: capability, busy: false, dialog: null, open: vi.fn(), reconnect: vi.fn() };
    expect(
      renderToStaticMarkup(<SharedRoomButtons {...props} state={{ ...state, documentVersion: 1 }} />),
    ).not.toContain('Project versions');
    expect(renderToStaticMarkup(<SharedRoomButtons {...props} state={state} />)).toContain('Project versions');
  });
});
