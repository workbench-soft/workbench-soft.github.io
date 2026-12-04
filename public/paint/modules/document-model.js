// Generated from src/paint/engine/document-model.ts. Do not edit directly.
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
    restore(saved) {
      revision = saved;
    },
    capture(layers, activeId, width, height) {
      return { layers: layers.slice(), activeId, revision, width, height };
    },
  };
}

function createLayerKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function createLayerFactory(makeCanvas) {
  let nextId = 1;

  return {
    get nextName() {
      return 'Layer ' + nextId;
    },
    create(name, width, height) {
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
        blend: 'source-over',
        canvas,
      };
    },
    duplicate(original) {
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

export function hasLayerRoom(count, width, height, maxLayers, maxPixels) {
  return count < maxLayers && (count + 1) * width * height <= maxPixels;
}

export function countRetainedLayerPixels(layers, retained) {
  const surfaces = new Set();
  for (const layer of layers) {
    surfaces.add(layer.canvas);
    const source = retained(layer.canvas);
    if (source) surfaces.add(source);
  }
  return [...surfaces].reduce((sum, surface) => sum + surface.width * surface.height, 0);
}
