// Runs in the page. A whole-layer draw inside a clip repaints only the clip, so count that area.
export function installDrawArea() {
  const prototype = CanvasRenderingContext2D.prototype;
  const states = new WeakMap();
  const state = (ctx) => {
    if (!states.has(ctx)) states.set(ctx, { clip: Infinity, path: 0, saved: [] });
    return states.get(ctx);
  };
  const before = (name, track) => {
    const original = prototype[name];
    prototype[name] = function (...args) {
      track(state(this), args);
      return original.apply(this, args);
    };
  };
  before('save', (s) => s.saved.push(s.clip));
  before('restore', (s) => s.saved.length && (s.clip = s.saved.pop()));
  before('beginPath', (s) => (s.path = 0));
  before('rect', (s, [, , width, height]) => (s.path += Math.abs(width * height)));
  before('clip', (s) => (s.clip = Math.min(s.clip, s.path || Infinity)));
  window.paintDrawArea = (ctx, args) => {
    const [image] = args;
    const [width, height] = args.length === 9 ? args.slice(7) : args.length === 5 ? args.slice(3) : [];
    return Math.min(state(ctx).clip, (width ?? image.width) * (height ?? image.height));
  };
}
