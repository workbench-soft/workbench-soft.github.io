import type {
  PresencePoint,
  PresenceSample,
  PresenceSelection,
  PresenceSize,
  PresenceStroke,
} from '../collaboration/presence-types';

export type PresenceInputOptions = {
  tool: string;
  drawing: boolean;
  width?: number;
  color?: string;
  opacity?: number;
  selection?: PresenceSelection | null;
};
const empty: PresenceSample = { tool: null, cursor: null, selection: null, stroke: null };
const freehand = new Set(['brush', 'pencil', 'eraser', 'clone', 'inpaint']);

export function createPresenceInput(size: () => PresenceSize) {
  let sample = empty;
  let strokeId = 0;
  const listeners = new Set<(sample: PresenceSample, immediate: boolean) => void>();
  const publish = (next: PresenceSample, immediate: boolean) => {
    sample = next;
    for (const listener of listeners) listener(next, immediate);
  };
  return {
    getLocal: () => sample,
    subscribe(listener: (sample: PresenceSample, immediate: boolean) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    sample(point: PresencePoint | null, options: PresenceInputOptions) {
      if (!listeners.size) return;
      const { width, height } = size();
      const valid = point && Number.isFinite(point.x) && Number.isFinite(point.y);
      const bounded = valid
        ? { x: Math.max(0, Math.min(width, point.x)), y: Math.max(0, Math.min(height, point.y)) }
        : null;
      const cursor = valid && point.x >= 0 && point.y >= 0 && point.x <= width && point.y <= height ? bounded : null;
      let stroke: PresenceStroke | null = null;
      if (options.drawing && bounded) {
        const previous = sample.stroke?.tool === options.tool ? sample.stroke : null;
        const points = previous ? [...previous.points, bounded].slice(-128) : [bounded];
        stroke = {
          id: previous?.id ?? ++strokeId,
          tool: options.tool,
          width: Math.max(1, Math.min(200, options.width ?? 1)),
          color: options.color ?? '#20232a',
          opacity: Math.max(0, Math.min(1, options.opacity ?? 1)),
          points: !freehand.has(options.tool) && previous ? [previous.points[0], bounded] : points,
        };
      }
      const selection = options.selection;
      const clipped = selection
        ? {
            x: Math.max(0, selection.x),
            y: Math.max(0, selection.y),
            w: Math.min(width, selection.x + selection.w) - Math.max(0, selection.x),
            h: Math.min(height, selection.y + selection.h) - Math.max(0, selection.y),
          }
        : null;
      publish(
        { tool: options.tool, cursor, stroke, selection: clipped && clipped.w > 0 && clipped.h > 0 ? clipped : null },
        false,
      );
    },
    end() {
      if (sample.stroke) publish({ ...sample, stroke: null }, true);
    },
    clearLocal() {
      publish(empty, true);
    },
    dispose() {
      listeners.clear();
      sample = empty;
    },
  };
}
