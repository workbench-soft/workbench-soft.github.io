import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SharedGenerationRows } from '../ui/SharedGenerationRows';
import { SharedGenerationPanel } from '../ui/SharedGenerationPanel';
import { SharedRoomButtons } from '../ui/SharedRoomButtons';
import { retained, generationRenderPort as port } from './shared-generation-render-fixture';
import { renderDocument } from '../accessibility-fixture';

describe('shared generation permission controls', () => {
  it('is accessible', async () => {
    const state = {
      mode: 'shared' as const,
      busy: false,
      role: 'owner' as const,
      documentVersion: 2 as const,
      epoch: 2,
    };
    const document = renderDocument(
      renderToStaticMarkup(<SharedGenerationPanel port={port()} state={state} busy={false} close={vi.fn()} />),
    );
    await expect(document.body).toBeAccessible();
    for (const role of ['owner', 'editor', 'viewer'] as const) {
      const rows = renderDocument(
        renderToStaticMarkup(
          <SharedGenerationRows
            items={[retained]}
            port={port()}
            state={{ ...state, role, canReplaceGeneration: true }}
            busy={false}
            act={vi.fn()}
          />,
        ),
      );
      await expect(rows.body).toBeAccessible();
    }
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
