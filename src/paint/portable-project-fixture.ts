import { vi } from 'vitest';
import { createProjectEncoder } from './engine/project-encoding';
import { portableProject } from './engine/project-format';
import type { Cache } from './engine/raster-transform-storage-types';

type Layer = { id: number; canvas: HTMLCanvasElement };

// Node has Blob but no FileReader, which turns encoded layers into data URLs.
export function stubFileReader() {
  class Reader {
    result = '';
    onload?: () => void;
    readAsDataURL(blob: Blob) {
      void blob.arrayBuffer().then((bytes) => {
        this.result = 'data:' + blob.type + ';base64,' + Buffer.from(bytes).toString('base64');
        this.onload?.();
      });
    }
  }
  vi.stubGlobal('FileReader', Reader);
}

export async function encodePortable<L extends Layer>(
  state: { width: number; height: number; activeId: number; layers: readonly L[] },
  cache?: Cache<HTMLCanvasElement>,
) {
  return portableProject(await createProjectEncoder(new WeakSet(), cache)(state, new Map()));
}
