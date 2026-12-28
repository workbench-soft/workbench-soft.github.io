import { createPresenceInput } from './shared-presence-input.js';
import type { renderSharedPresence, PresenceView } from './shared-presence-render.js';
import type { PresenceEnginePort, PresencePeer } from '../collaboration/presence-types';

type Options = {
  viewport: HTMLElement;
  view: () => PresenceView;
  request: (callback: FrameRequestCallback) => number;
  cancel: (handle: number) => void;
};

export function createSharedPresenceSurface(options: Options) {
  const { viewport, view, request, cancel } = options;
  const input = createPresenceInput(view);
  const canvas = viewport.ownerDocument.createElement('canvas');
  canvas.className = 'shared-presence-overlay';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');
  viewport.append(canvas);
  let peers: readonly PresencePeer[] = [];
  let frame: number | null = null;
  let disposed = false;
  let render: typeof renderSharedPresence | undefined;
  const paint = () => {
    frame = null;
    if (disposed) return;
    const width = Math.max(1, viewport.clientWidth),
      height = Math.max(1, viewport.clientHeight);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    render?.(context, width, height, view(), peers);
  };
  const refresh = () => {
    if (!disposed && peers.length && frame === null) frame = request(paint);
  };
  const port: PresenceEnginePort<typeof renderSharedPresence> = {
    getLocal: input.getLocal,
    subscribe(listener, renderer) {
      render = renderer;
      return input.subscribe(listener);
    },
    clearLocal: input.clearLocal,
    show(next) {
      if (disposed) return;
      peers = next.slice(0, 32);
      canvas.hidden = !peers.length;
      if (!peers.length) {
        if (frame !== null) cancel(frame);
        frame = null;
        context.clearRect(0, 0, canvas.width, canvas.height);
      } else refresh();
    },
  };
  return {
    port,
    sample: input.sample,
    setSelection: input.setSelection,
    end: input.end,
    clear: input.clearLocal,
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame !== null) cancel(frame);
      input.dispose();
      canvas.remove();
    },
  };
}
