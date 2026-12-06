// Generated from src/paint/engine/smart-request-queue.ts. Do not edit directly.
export function createSmartRequestQueue(segment, failed) {
  let latestRequest = 0;
  let latestFrame;
  let queue = Promise.resolve();
  return {
    push(data) {
      latestRequest = data.id;
      if (data.rgba) latestFrame = { key: data.key, rgba: data.rgba };
      const { id, key, w, h, x, y, method } = data;
      const prompt = { id, key, w, h, x, y, method };
      const current = () => ({ ...prompt, rgba: latestFrame?.key === key ? latestFrame.rgba : undefined });
      queue = queue
        .then(() => {
          if (id === latestRequest) return segment(current());
        })
        .catch((error) => {
          if (id === latestRequest) return failed(current(), error);
        });
    },
    drain: () => queue,
  };
}
