import { vi } from 'vitest';
import { createAutosaveController } from '../../public/paint/modules/autosave-controller.js';
import { createProjectEncoder } from '../../public/paint/modules/project-encoding.js';

export function recoveryFixture(defer = false) {
  const blob = new Blob(['pixels'], { type: 'image/png' });
  const put = vi.fn();
  const status = vi.fn();
  const error = vi.fn();
  let release = () => {};
  let signalEncoding: () => void = () => {};
  const encodingStarted = new Promise<void>((resolve) => {
    signalEncoding = resolve;
  });
  const encode = vi.fn((callback: (value: Blob) => void) => {
    if (defer) {
      release = () => callback(blob);
      signalEncoding();
    } else callback(blob);
  });
  const canvas = { toBlob: encode } as unknown as HTMLCanvasElement;
  let layers = [{ id: 7, canvas, name: 'Ink', opacity: 0.5, visible: true, locked: false, blend: 'source-over' }];
  let revision = Symbol();
  const activeId = 7;
  const snapshot = () => ({ layers, activeId, revision, width: 3, height: 2 });
  const context = {
    id: 'this-tab',
    name: 'Ink',
    original: snapshot() as ReturnType<typeof snapshot> | null,
    generation: Symbol(),
    get revision() {
      return revision;
    },
    activeId,
    past: [] as ReturnType<typeof snapshot>[],
    next: [] as ReturnType<typeof snapshot>[],
    enabled: true,
    ready: true,
    gesture: false,
    loading: false,
    opacityEdit: false,
  };
  const autosave = createAutosaveController({
    read: () => ({ ...context }),
    snapshot,
    encode: createProjectEncoder(new WeakSet()),
    write: put,
    onStatus: status,
    onError: error,
    onCheckpoint: vi.fn(),
    onCommit: vi.fn(),
  });
  const edit = () => {
    context.past.push(snapshot());
    revision = Symbol();
    context.next = [];
    autosave.schedule();
  };
  return {
    autosave,
    context,
    blob,
    put,
    status,
    error,
    encode,
    encodingStarted,
    release: () => release(),
    edit,
    undo() {
      const state = context.past.pop();
      if (!state) return;
      context.next.push(snapshot());
      revision = state.revision;
      autosave.schedule();
    },
    metadata(opacity: number) {
      edit();
      layers = [{ ...layers[0], opacity }];
    },
    pixels() {
      edit();
      layers = [{ ...layers[0], canvas: { toBlob: canvas.toBlob } as HTMLCanvasElement }];
    },
    switchDocument() {
      context.generation = Symbol();
      revision = Symbol();
      context.original = null;
      autosave.reset();
    },
  };
}
