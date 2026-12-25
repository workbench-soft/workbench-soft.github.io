import type { CorrectionProjection } from './document-v3-projection';
import { SharedRoomFailure } from './room-api';
import { serverMember } from './room-load-values';
import { projectLocalStrokes, type LocalStroke } from './room-v3-queue-projection';
import type { V3SessionOptions } from './room-v3-session-types';
import type { RoomV3State } from './room-v3-state';

type Confirmed = { projection: CorrectionProjection; state: RoomV3State };
type Shown = { projection: CorrectionProjection; key: string };

/** Names the strokes in their order. A stroke that gets confirmed in place keeps the key. */
function rasterKey({ snapshot }: CorrectionProjection, strokes: readonly LocalStroke[]) {
  const { epoch, layers, operations } = snapshot.raster;
  const ids = new Set([...operations, ...strokes].map(({ id }) => id));
  return JSON.stringify([epoch, layers, [...ids]]);
}

/** Keeps the pixels on screen when only their confirmation is new. */
function reusePixels(next: CorrectionProjection, { projection: { raster } }: Shown) {
  const pixels = new Map(raster.layers.map((layer) => [layer.id, layer.pixels]));
  const layers = next.document.layers.map((layer) => ({ ...layer, pixels: pixels.get(layer.id) ?? layer.pixels }));
  return { ...next, raster, document: { ...next.document, layers } };
}

/** The confirmed document, and the same document with the unsent strokes on top for the editor. */
export function createV3SessionView(
  publish: V3SessionOptions['publish'],
  unsent: () => Promise<readonly LocalStroke[]>,
  assertActive: () => void,
) {
  let confirmed: Confirmed | undefined;
  let shown: Shown | undefined;
  let tail: Promise<void> = Promise.resolve();
  function show(next?: Confirmed) {
    const task = tail.then(async () => {
      const base = next ?? confirmed;
      if (!base) return;
      const strokes = await unsent();
      assertActive();
      const key = rasterKey(base.projection, strokes);
      const local = projectLocalStrokes(base.projection, strokes);
      const projection = shown?.key === key ? reusePixels(local, shown) : local;
      await publish(projection, base.state);
      assertActive();
      confirmed = base;
      shown = { projection, key };
    });
    tail = task.catch(() => {});
    return task;
  }
  return {
    confirm: (projection: CorrectionProjection, state: RoomV3State) => show({ projection, state }),
    refresh: () => show(),
    confirmed: () => confirmed,
    current() {
      assertActive();
      if (!confirmed) throw new SharedRoomFailure('operation');
      serverMember(confirmed.state.member);
      return confirmed;
    },
    pixels: (layerId: string) => shown?.projection.raster.layers.find((layer) => layer.id === layerId)?.pixels,
    dispose() {
      confirmed = shown = undefined;
    },
  };
}
export type V3SessionView = ReturnType<typeof createV3SessionView>;
