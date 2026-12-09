import type { FixtureBox } from '../../shared/machine-compound-geometry.ts';

export function CompoundPartIcon({
  boxes,
  color,
  scale,
}: {
  boxes: readonly FixtureBox[];
  color: string;
  scale?: number;
}) {
  return (
    <g transform={scale === undefined ? undefined : 'translate(50 32) scale(' + scale + ')'} fill={color}>
      {boxes.map(({ x, y, w, h, angle }) => (
        <rect
          key={x + ',' + y}
          x={-w / 2}
          y={-h / 2}
          width={w}
          height={h}
          transform={'translate(' + x + ' ' + y + ') rotate(' + (angle * 180) / Math.PI + ')'}
        />
      ))}
    </g>
  );
}
