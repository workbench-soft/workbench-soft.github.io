import { vi } from 'vitest';
import { createSharedEditorBinding } from './engine/shared-editor-binding';
import type { SharedCanvasDocument, SharedEditorCommands } from './collaboration/editor-port';

export function editorBindingFixture(options: { ready?: () => Promise<void>; busy?: () => boolean } = {}) {
  let artwork = 'local';
  let busy = false;
  const ports = {
    ready: options.ready,
    busy: options.busy ?? (() => busy),
    prepareLocal: vi.fn(async () => undefined),
    prepare: () => 'shared',
    capture: () => artwork,
    enter: (value: string) => {
      artwork = value;
    },
    restore: (value: string) => {
      artwork = value;
    },
    apply: vi.fn(),
    cancel: vi.fn(),
    refresh: vi.fn(),
    exportProject: vi.fn(),
  };
  const commands: SharedEditorCommands = {
    access: () => ({ allowed: false, reason: 'View only' }),
    canUndo: () => false,
    canRedo: () => false,
    undo: vi.fn(),
    redo: vi.fn(),
    flush: vi.fn(),
  };
  const binding = createSharedEditorBinding(ports);
  const document = { width: 1, height: 1, layers: [] } as SharedCanvasDocument;
  return {
    binding,
    ports,
    commands,
    document,
    artwork: () => artwork,
    setBusy: (value: boolean) => {
      busy = value;
    },
  };
}

export function startup() {
  let resolve = () => {};
  const pending = new Promise<void>((complete) => {
    resolve = complete;
  });
  return { ready: vi.fn(() => pending), resolve };
}
