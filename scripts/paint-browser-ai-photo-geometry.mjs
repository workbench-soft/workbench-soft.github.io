/** Installed in the page: turns an annotation into a reference mask and a click that no person chose. */
export function installReferenceMask() {
  /** A mask image numbers each object by color. A cutout or an outline is one object by its alpha. */
  function largestObject(labels, byColor) {
    const ids = new Uint32Array(labels.length / 4);
    const counts = new Map();
    for (let i = 0; i < ids.length; i++) {
      const [r, g, b, a] = labels.subarray(i * 4, i * 4 + 4);
      ids[i] = byColor ? (r << 16) | (g << 8) | b : Number(a > 20);
      if (ids[i]) counts.set(ids[i], (counts.get(ids[i]) ?? 0) + 1);
    }
    const largest = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!largest) throw new Error('No annotated foreground');
    return Uint8Array.from(ids, (id) => Number(id === largest));
  }

  /** The pixel farthest from the edge of the object. */
  function innermost(area, w, h) {
    const distance = new Uint16Array(area.length);
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : distance[y * w + x]);
    let best = 0;
    for (let i = 0; i < area.length; i++) {
      const x = i % w;
      const y = (i - x) / w;
      if (area[i]) distance[i] = 1 + Math.min(at(x - 1, y), at(x, y - 1));
    }
    for (let i = area.length - 1; i >= 0; i--) {
      const x = i % w;
      const y = (i - x) / w;
      if (distance[i]) distance[i] = Math.min(distance[i], 1 + at(x + 1, y), 1 + at(x, y + 1));
      if (distance[i] > distance[best]) best = i;
    }
    return best;
  }

  /** Shared area divided by joint area: 1 is a perfect match. */
  function overlap(expected, actual, offset = 0) {
    let intersection = 0;
    let union = 0;
    for (let i = 0; i < expected.length; i++) {
      const hit = Boolean(actual[offset + i]);
      if (hit && expected[i]) intersection++;
      if (hit || expected[i]) union++;
    }
    return union ? intersection / union : 0;
  }
  window.paintReferenceMask = { largestObject, innermost, overlap };
}
