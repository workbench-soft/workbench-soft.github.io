export function flood(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  tolerance: number,
  contiguous: boolean,
  allowed?: (index: number) => boolean,
) {
  const result = new Uint8Array(w * h);
  if (x < 0 || x >= w || y < 0 || y >= h) return result;
  const seed = y * w + x,
    offset = seed * 4;
  if (allowed && !allowed(seed)) return result;
  const red = data[offset];
  const green = data[offset + 1];
  const blue = data[offset + 2];
  const alpha = data[offset + 3];
  const matches = (i: number) => {
    if (allowed && !allowed(i)) return false;
    const p = i * 4;
    return (
      Math.abs(data[p] - red) <= tolerance &&
      Math.abs(data[p + 1] - green) <= tolerance &&
      Math.abs(data[p + 2] - blue) <= tolerance &&
      Math.abs(data[p + 3] - alpha) <= tolerance
    );
  };
  if (!contiguous) {
    for (let i = 0; i < result.length; i++) if (matches(i)) result[i] = 255;
    return result;
  }
  // Queue the ends of each connected horizontal run once, as soon as it is marked.
  let queue = new Int32Array(Math.min(1024, result.length * 2));
  let head = 0;
  let tail = 0;
  const markRun = (index: number) => {
    const first = index - (index % w);
    const last = first + w - 1;
    let left = index;
    let right = index;
    while (left > first && !result[left - 1] && matches(left - 1)) left--;
    while (right < last && !result[right + 1] && matches(right + 1)) right++;
    result.fill(255, left, right + 1);
    if (tail === queue.length) {
      if (head * 2 >= tail) {
        queue.copyWithin(0, head);
      } else {
        const grown = new Int32Array(Math.min(queue.length * 2, result.length * 2));
        grown.set(queue.subarray(head));
        queue = grown;
      }
      tail -= head;
      head = 0;
    }
    queue[tail++] = left;
    queue[tail++] = right;
    return right;
  };
  const visitRow = (left: number, right: number) => {
    for (let i = left; i <= right; i++) {
      if (!result[i] && matches(i)) i = markRun(i);
    }
  };
  if (!matches(seed)) return result;
  markRun(seed);
  while (head < tail) {
    const left = queue[head++];
    const right = queue[head++];
    if (left >= w) visitRow(left - w, right - w);
    if (right + w < result.length) visitRow(left + w, right + w);
  }
  return result;
}
