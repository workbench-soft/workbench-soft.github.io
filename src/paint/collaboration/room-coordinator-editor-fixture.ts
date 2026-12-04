import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { SharedEditorCommands, SharedEditorPort } from './editor-port';

export function coordinatorEditorFixture() {
  const target = new EventTarget() as Document;
  const detach = vi.fn(),
    prepare = vi.fn(async () => {}),
    exported = vi.fn();
  let commands: SharedEditorCommands | undefined;
  const attach = vi.fn<SharedEditorPort['attach']>((_document, incoming) => {
    commands = incoming;
    return {
      apply: vi.fn(),
      refresh: vi.fn(),
      detach,
      updateLayers: vi.fn(),
      cancelRestrictedGesture: vi.fn(),
      replaceDocument: vi.fn(),
      cancelGesture: vi.fn(),
    };
  });
  registerPaintPort(target, 'collaboration-editor', {
    busy: () => false,
    prepare,
    attach,
    exportProject: exported,
    documentV2: true,
    layerMetadata: true,
  });
  registerPaintPort(target, 'raster-commits', { subscribe: () => () => {} });
  registerPaintPort(target, 'sharing-source', {
    preview: vi.fn(),
    capture: vi.fn(),
    captureCurrent: vi.fn(),
    hold: () => () => {},
  });
  return { target, detach, prepare, attach, exported, commands: () => commands! };
}
