// The share of a pixel that lies inside a shape, from the geometry alone. No canvas draws anything here.

const samples = 16;
// Half the diagonal of a pixel. An edge further than this from the center leaves the pixel whole.
const reach = Math.SQRT1_2;

function share(inside, x, y) {
  let hits = 0;
  for (let row = 0; row < samples; row++) {
    for (let col = 0; col < samples; col++) {
      if (inside(x + (col + 0.5) / samples, y + (row + 0.5) / samples)) hits++;
    }
  }
  return hits / samples ** 2;
}

function distanceTo(points, x, y) {
  let nearest = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [from, to] = [points[i - 1], points[i]];
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const along = ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy);
    const t = Math.max(0, Math.min(1, along));
    const [ox, oy] = [x - from.x - t * dx, y - from.y - t * dy];
    nearest = Math.min(nearest, ox * ox + oy * oy);
  }
  return Math.sqrt(nearest);
}

/** A path drawn with a round pen: each point within half the width of the path. */
export function penArea(points, width) {
  const radius = width / 2;
  return (x, y) => {
    const distance = distanceTo(points, x + 0.5, y + 0.5) - radius;
    if (Math.abs(distance) > reach) return distance < 0 ? 1 : 0;
    return share((px, py) => distanceTo(points, px, py) < radius, x, y);
  };
}

export function rectPath(a, b) {
  return [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }, a];
}

export function ellipsePath(a, b) {
  const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return Array.from({ length: 181 }, (_, i) => {
    const angle = (i * Math.PI) / 90;
    return {
      x: center.x + ((b.x - a.x) / 2) * Math.cos(angle),
      y: center.y + ((b.y - a.y) / 2) * Math.sin(angle),
    };
  });
}

/** A line with 2 head strokes, each turned back by 1/7 of a half turn. */
export function arrowPath(a, b, head) {
  const back = Math.atan2(a.y - b.y, a.x - b.x);
  const side = (turn) => ({ x: b.x + head * Math.cos(back + turn), y: b.y + head * Math.sin(back + turn) });
  return [a, b, side(Math.PI / 7), b, side(-Math.PI / 7)];
}

export function rectArea(a, b) {
  return (x, y) => share((px, py) => px > a.x && px < b.x && py > a.y && py < b.y, x, y);
}

export function ellipseArea(a, b) {
  const [rx, ry] = [(b.x - a.x) / 2, (b.y - a.y) / 2];
  const inside = (px, py) => ((px - a.x) / rx - 1) ** 2 + ((py - a.y) / ry - 1) ** 2 < 1;
  return (x, y) => share(inside, x, y);
}
