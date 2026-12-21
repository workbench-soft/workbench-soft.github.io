import { buildReplayIndex } from '../shared/machine-replay-index.ts';
import { decodeReplayDocument } from '../shared/machine-replay-document.ts';
import { chooseCompatRapier } from '../shared/spatial/rapier-compat.ts';

chooseCompatRapier();

self.addEventListener('message', async (event: MessageEvent<unknown>) => {
  try {
    const document = decodeReplayDocument(event.data);
    let previous = 0;
    const index = await buildReplayIndex(document, {
      yield: () => new Promise((resolve) => setTimeout(resolve, 0)),
      progress: (tick) => {
        if (performance.now() - previous < 100 && tick !== document.checkpoint.tick) return;
        previous = performance.now();
        self.postMessage({ t: 'progress', tick }, { transfer: [] });
      },
    });
    self.postMessage(
      { t: 'ready', document, index },
      { transfer: [index.ticks.buffer, index.poses.buffer, index.signals.buffer] },
    );
  } catch (error) {
    self.postMessage(
      { t: 'error', message: error instanceof Error ? error.message : 'Replay preparation failed.' },
      { transfer: [] },
    );
  }
});
