// A small drawing for each campaign chapter, made of the parts that chapter teaches.
// Shapes: c = circle (x y r), l = line (x1 y1 x2 y2), r = rectangle (x y w h), p = path.
type Shape = readonly [kind: 'c' | 'l' | 'r', cls: string, ...numbers: number[]] | readonly ['p', string, string];

const scenes: Record<number, readonly Shape[]> = {
  1: [
    ['c', 'ball', 14, 10, 5],
    ['l', 'beam', 6, 20, 40, 32],
    ['l', 'beam', 40, 38, 58, 38],
  ],
  2: [
    ['c', 'ball', 18, 12, 5],
    ['p', 'path', 'M8 40 Q18 8 30 40 Q40 18 50 40'],
    ['l', 'beam', 4, 42, 60, 42],
  ],
  3: [
    ['l', 'beam', 8, 26, 56, 18],
    ['p', 'part', 'M28 34 L32 22 L36 34 Z'],
    ['c', 'ball', 12, 18, 4],
  ],
  4: [
    ['c', 'beam', 30, 26, 14],
    ['l', 'beam', 16, 26, 44, 26],
    ['l', 'beam', 30, 12, 30, 40],
    ['c', 'ball', 30, 34, 4],
  ],
  5: [
    ['r', 'beam', 6, 28, 40, 8],
    ['r', 'part', 18, 18, 9, 9],
    ['p', 'path', 'M50 10 v24 M54 14 v16'],
  ],
  6: [
    ['c', 'beam', 20, 24, 10],
    ['c', 'beam', 40, 24, 6],
    ['l', 'beam', 20, 34, 20, 42],
    ['r', 'part', 15, 40, 10, 6],
  ],
  7: [
    ['r', 'part', 6, 30, 14, 10],
    ['p', 'path', 'M20 35 H36'],
    ['c', 'beam', 44, 35, 7],
    ['p', 'path', 'M44 8 v8 M40 12 h8'],
  ],
  8: [
    ['p', 'beam', 'M10 12 H24 M10 24 H24 M24 8 v20 Q36 18 24 8'],
    ['p', 'path', 'M36 18 H54'],
    ['c', 'ball', 54, 18, 3],
  ],
  9: [
    ['c', 'ball', 10, 12, 4],
    ['l', 'beam', 4, 20, 24, 28],
    ['r', 'part', 26, 26, 8, 8],
    ['c', 'beam', 50, 30, 6],
  ],
  10: [
    ['c', 'ball', 8, 8, 4],
    ['l', 'beam', 4, 16, 20, 22],
    ['c', 'beam', 30, 28, 6],
    ['r', 'part', 46, 22, 10, 12],
  ],
  // Chapter 13: a candle under a kettle, a wire to a cannon and its shot.
  13: [
    ['r', 'part', 6, 30, 4, 12],
    ['r', 'part', 2, 16, 12, 8],
    ['p', 'path', 'M14 20 H30 V34'],
    ['r', 'beam', 30, 34, 16, 8],
    ['c', 'ball', 56, 26, 4],
  ],
};

function draw(shape: Shape, index: number) {
  const cls = 'art-' + shape[1];
  if (shape[0] === 'p') return <path key={index} class={cls} d={shape[2]} />;
  const [x = 0, y = 0, a = 0, b = 0] = shape.slice(2) as number[];
  if (shape[0] === 'c') return <circle key={index} class={cls} cx={x} cy={y} r={a} />;
  if (shape[0] === 'l') return <line key={index} class={cls} x1={x} y1={y} x2={a} y2={b} />;
  return <rect key={index} class={cls} x={x} y={y} width={a} height={b} />;
}

export function ChapterArt({ id }: { id: number }) {
  return (
    <svg class="chapter-art" viewBox="0 0 64 48" aria-hidden="true" focusable="false" data-chapter-art={id}>
      {(scenes[id] ?? []).map(draw)}
    </svg>
  );
}
