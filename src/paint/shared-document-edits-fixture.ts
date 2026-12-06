import { vi } from 'vitest';
import { createSharedDocumentEdits } from './engine/shared-document-edits';
import { createRasterTransformCache } from './engine/raster-transform-source';
import type { DocumentV2EditorCommands } from './collaboration/document-v2-editor-types';
import { sharedCanvasLayer } from './shared-canvas-fixture';

export function documentEditFixture() {
  let state = { width: 2, height: 1, layers: [sharedCanvasLayer()] };
  const commands = {
    access: () => ({ allowed: true, reason: null }),
    begin: vi.fn(() => ({ id: Symbol() })),
    commit: vi.fn<DocumentV2EditorCommands['commit']>(async () => true),
    cancel: vi.fn(),
  };
  const failed = vi.fn(),
    changed = vi.fn(),
    restore = vi.fn((before: typeof state) => {
      state = before;
    });
  const edits = createSharedDocumentEdits({
    active: () => true,
    commands: () => commands,
    snapshot: () => state,
    restore,
    cache: createRasterTransformCache(),
    failed,
    changed,
  });
  return {
    commands,
    edits,
    failed,
    changed,
    restore,
    state: () => state,
    replace: (value: typeof state) => {
      state = value;
    },
  };
}
