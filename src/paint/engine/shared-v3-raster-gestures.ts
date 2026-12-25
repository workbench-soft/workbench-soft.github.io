import type { SharedV3RasterCommands } from '../collaboration/editor-port';
import type { DirtyRegion } from './dirty-region';
import { createRegionPatch } from '../../../public/paint/modules/collaboration-region.js';

type Layer = { id: number; layerKey: string; canvas: HTMLCanvasElement };
type Snapshot = { layers: readonly Layer[] };

const results = {
  true: 'Shared stroke saved.',
  false: 'No pixels changed.',
  queued: 'Stroke kept on this device. It is sent once the connection is back.',
};

export function createV3RasterGestures<S extends Snapshot>(ports: {
  commands: () => SharedV3RasterCommands | undefined;
  active: () => Layer;
  prepare: () => S;
  restore: (state: S) => void;
  say: (message: string) => void;
}) {
  const drafts = new WeakMap<
    S,
    { commands: SharedV3RasterCommands; stamp: NonNullable<ReturnType<SharedV3RasterCommands['capture']>> }
  >();
  return {
    prepare(commands: SharedV3RasterCommands) {
      const stamp = commands.capture(ports.active().layerKey);
      if (!stamp) {
        ports.say('Wait for shared changes to save, or select a visible unlocked raster layer.');
        return null;
      }
      return () => {
        const before = ports.prepare();
        drafts.set(before, { commands, stamp });
        return before;
      };
    },
    publish(before: S, region?: DirtyRegion) {
      const held = drafts.get(before);
      drafts.delete(before);
      let patch: ReturnType<typeof createRegionPatch> | undefined;
      try {
        const after = ports.active();
        const previous = before.layers.find((layer) => layer.id === after.id);
        if (
          !held ||
          !previous ||
          previous.layerKey !== held.stamp.layerId ||
          after.layerKey !== held.stamp.layerId ||
          ports.commands() !== held.commands
        )
          throw new Error('The shared drawing layer changed.');
        if (region?.w && region.h) {
          const { x, y, w, h } = region;
          patch = createRegionPatch(
            previous.canvas.getContext('2d')!.getImageData(x, y, w, h).data,
            after.canvas.getContext('2d')!.getImageData(x, y, w, h).data,
            after.canvas.width,
            after.canvas.height,
            region,
          );
        }
      } catch {
        ports.say('The shared stroke could not be captured. Draw it again.');
      } finally {
        // Restore the copy-on-write base even if patch extraction fails.
        // Only the admitted receiver may install durable raster pixels.
        ports.restore(before);
      }
      if (!patch?.runs.length || !held || ports.commands() !== held.commands) return;
      const feedback = (message: string) => {
        if (ports.commands() === held.commands) ports.say(message);
      };
      feedback('Saving shared stroke...');
      void held.commands.commit({ ...held.stamp, patch }).then(
        (saved) => feedback(results[String(saved) as keyof typeof results]),
        () => feedback('The stroke could not be saved. Check the shared project status before continuing.'),
      );
    },
  };
}
