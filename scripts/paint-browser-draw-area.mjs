// Runs in the page. A whole-layer draw inside a clip repaints only the clip, so count that area.
// Only rectangle clips lower the count. Any other path counts as unclipped, so it cannot hide a repaint.
export function installDrawArea() {
  const prototype = CanvasRenderingContext2D.prototype;
  const states = new WeakMap();
  const state = (ctx) => {
    if (!states.has(ctx)) states.set(ctx, { clip: Infinity, path: 0, saved: [] });
    return states.get(ctx);
  };
  const scaled = (ctx, width, height) => {
    const { a, b, c, d } = ctx.getTransform();
    return Math.abs(width * height * (a * d - b * c));
  };
  const before = (name, track) => {
    const original = prototype[name];
    prototype[name] = function (...args) {
      track(state(this), args, this);
      return original.apply(this, args);
    };
  };
  before('save', (s) => s.saved.push(s.clip));
  before('restore', (s) => s.saved.length && (s.clip = s.saved.pop()));
  before('beginPath', (s) => (s.path = 0));
  before('rect', (s, [, , width, height], ctx) => (s.path += scaled(ctx, width, height)));
  for (const name of ['lineTo', 'arc', 'arcTo', 'ellipse', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo'])
    before(name, (s) => (s.path = Infinity));
  before('clip', (s, [path]) => (s.clip = Math.min(s.clip, path instanceof Path2D ? Infinity : s.path || Infinity)));
  window.paintDrawArea = (ctx, args) => {
    const [image] = args;
    const [width, height] = args.length === 9 ? args.slice(7) : args.length === 5 ? args.slice(3) : [];
    return Math.min(state(ctx).clip, scaled(ctx, width ?? image.width, height ?? image.height));
  };
}
