import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { bindSharedEditor } from './editor-connection-binding';
import { bindDocumentV2Editor } from './document-v2-editor-binding';
import { disposeEditorResources } from './editor-connection-cleanup';
import { createEditorConnectionState } from './editor-connection-state';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorPort } from './editor-port';

// Explicit trusted attachment only: neither a URL fragment nor a room ID can
// authorize this connection. No provider, room creation or upload happens here.
export function connectSharedEditor(options: SharedEditorConnectionOptions) {
  const state = createEditorConnectionState(options.onError);
  let port: SharedEditorPort | undefined;
  let commitsReady = false;
  let binding: { dispose: () => void | Promise<void>; refresh: () => void } | undefined;
  let disposing: Promise<void> | undefined;
  const preparation = new AbortController();
  let attempted = false;
  const stops: (() => void)[] = [];
  let resolveReady: (attached: boolean) => void;
  const ready = new Promise<boolean>((resolve) => {
    resolveReady = resolve;
  });
  const dispose = () => {
    if (state.getSnapshot().status === 'disposed') return disposing;
    preparation.abort();
    try {
      disposeEditorResources([
        () => state.update('disposed'),
        ...stops.splice(0),
        () => {
          const result = binding?.dispose();
          if (result) disposing = result;
        },
      ]);
    } finally {
      resolveReady(false);
    }
    return disposing;
  };
  const failed = (error: unknown) => {
    if (state.getSnapshot().status === 'disposed') return;
    state.block(error);
    resolveReady(false);
  };
  const bind = (editor: SharedEditorPort) => {
    if (state.getSnapshot().status === 'disposed') return;
    try {
      const complete = (next: NonNullable<typeof binding>) => {
        binding = next;
        if (state.getSnapshot().status === 'disposed') return binding.dispose();
        if (state.getSnapshot().status === 'waiting') state.update('connected');
        resolveReady(true);
      };
      if (options.documentV2)
        void bindDocumentV2Editor(options, editor, state.block, dispose, preparation.signal)
          .then(complete, failed)
          .catch(failed);
      else complete(bindSharedEditor(options, editor, state.block, dispose));
    } catch (error) {
      failed(error);
    }
  };
  const attach = () => {
    if (!port || !commitsReady || attempted || state.getSnapshot().status === 'disposed') return;
    attempted = true;
    const editor = port;
    try {
      if (editor.prepare) void editor.prepare().then(() => bind(editor), failed);
      else bind(editor);
    } catch (error) {
      failed(error);
    }
  };
  stops.push(
    awaitPaintPort(options.target, 'collaboration-editor', (value: SharedEditorPort) => {
      port = value;
      attach();
    }),
  );
  stops.push(
    awaitPaintPort(options.target, 'raster-commits', () => {
      commitsReady = true;
      attach();
    }),
  );
  return {
    ready,
    dispose,
    refresh: () => binding?.refresh(),
    getSnapshot: state.getSnapshot,
    subscribe: state.subscribe,
  };
}
