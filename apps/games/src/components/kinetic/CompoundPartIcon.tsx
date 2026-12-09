import type { ToyProfile } from '../../shared/machine-toy-profile.ts';
import type { FixtureBox } from '../../shared/machine-compound-geometry.ts';

export function CompoundPartIcon({
  boxes,
  color,
  scale,
  toy,
}: {
  boxes: readonly FixtureBox[];
  color: string;
  scale?: number;
  toy?: ToyProfile;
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
      {toy && toy.mode !== 'jump'
        ? [-toy.axleX, toy.axleX].map((x) => <circle key={x} cx={x} cy={toy.axleY} r={toy.radius} fill="#182b40" />)
        : null}
    </g>
  );
}
