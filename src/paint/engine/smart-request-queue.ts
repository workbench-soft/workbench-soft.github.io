type Frame = Uint8Array | Uint8ClampedArray;
export type SmartQueuedRequest<Bytes extends Frame = Uint8ClampedArray> = {
  id: number;
  key: string;
  w: number;
  h: number;
  x: number;
  y: number;
  method: string;
  rgba?: Bytes;
};

export function createSmartRequestQueue<Bytes extends Frame>(
  segment: (request: SmartQueuedRequest<Bytes>) => unknown,
  failed: (request: SmartQueuedRequest<Bytes>, error: unknown) => unknown,
) {
  let latestRequest = 0;
  let latestFrame: { key: string; rgba: Bytes } | undefined;
  let queue: Promise<unknown> = Promise.resolve();
  return {
    push(data: SmartQueuedRequest<Bytes>) {
      latestRequest = data.id;
      if (data.rgba) latestFrame = { key: data.key, rgba: data.rgba };
      const { id, key, w, h, x, y, method } = data;
      const prompt = { id, key, w, h, x, y, method };
      const current = () => ({ ...prompt, rgba: latestFrame?.key === key ? latestFrame.rgba : undefined });
      queue = queue
        .then(() => {
          if (id === latestRequest) return segment(current());
        })
        .catch((error: unknown) => {
          if (id === latestRequest) return failed(current(), error);
        });
    },
    drain: () => queue,
  };
}
