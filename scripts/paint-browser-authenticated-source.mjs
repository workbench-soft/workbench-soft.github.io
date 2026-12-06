import { awaitPaintPort } from '../public/paint/modules/paint-port-registry.js';
import { sha256 } from '../src/paint/collaboration/room-bytes.ts';

export function invokeAuthorizedPort(name, path, args = []) {
  return new Promise((resolve, reject) =>
    awaitPaintPort(document, name, (port) => {
      try {
        Promise.resolve(path.split('.').reduce((value, part) => value[part], port)(...args)).then(resolve, reject);
      } catch (error) {
        reject(error);
      }
    }),
  );
}

export async function authorizedSource() {
  const source = await invokeAuthorizedPort('sharing-source', 'captureCurrent');
  return {
    width: source.width,
    height: source.height,
    layers: await Promise.all(
      source.layers.map(async (layer) => {
        const { pixels, object, ...metadata } = layer;
        const { originalRaster, ...details } = object ?? {};
        return {
          ...metadata,
          pixels: await sha256(pixels),
          object: object
            ? {
                ...details,
                ...(originalRaster
                  ? { originalRaster: { ...originalRaster, pixels: await sha256(originalRaster.pixels) } }
                  : {}),
              }
            : null,
        };
      }),
    ),
  };
}
