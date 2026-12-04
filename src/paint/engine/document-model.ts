type CanvasSize = { width: number; height: number };
type DuplicableLayer = { id: number; name: string; locked: boolean; objectSourceKey?: unknown };

export function createDocumentRevisions() {
  let revision = Symbol();
  let generation = Symbol();

  return {
    get revision() {
      return revision;
    },
    get generation() {
      return generation;
    },
    advance() {
      revision = Symbol();
    },
    reset() {
      generation = Symbol();
      revision = Symbol();
    },
    restore(saved: symbol) {
      revision = saved;
    },
    capture<T>(layers: readonly T[], activeId: number, width: number, height: number) {
      return { layers: layers.slice(), activeId, revision, width, height };
    },
  };
}

function createLayerKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function createLayerFactory<C extends CanvasSize>(makeCanvas: () => C) {
  let nextId = 1;

  return {
    get nextName() {
      return 'Layer ' + nextId;
    },
    create(name: string, width: number, height: number) {
      const canvas = makeCanvas();
      canvas.width = width;
      canvas.height = height;
      return {
        id: nextId++,
        layerKey: createLayerKey(),
        name,
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over' as const,
        canvas,
      };
    },
    duplicate<T extends DuplicableLayer>(original: T) {
      const copy = {
        ...original,
        id: nextId++,
        layerKey: createLayerKey(),
        name: original.name + ' copy',
        locked: false,
      };
      delete copy.objectSourceKey;
      return copy;
    },
  };
}

export function hasLayerRoom(count: number, width: number, height: number, maxLayers: number, maxPixels: number) {
  return count < maxLayers && (count + 1) * width * height <= maxPixels;
}

export function countRetainedLayerPixels<C extends CanvasSize>(
  layers: readonly { canvas: C }[],
  retained: (canvas: C) => C | null | undefined,
) {
  const surfaces = new Set<C>();
  for (const layer of layers) {
    surfaces.add(layer.canvas);
    const source = retained(layer.canvas);
    if (source) surfaces.add(source);
  }
  return [...surfaces].reduce((sum, surface) => sum + surface.width * surface.height, 0);
}
