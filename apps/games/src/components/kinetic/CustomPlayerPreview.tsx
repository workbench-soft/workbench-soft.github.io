import { PARTS, type Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { sceneBounds } from '../../kinetic/viewport-fit.ts';
import { deliveryTolerance } from '../../shared/machine-goal-tolerances.ts';

export function CustomPlayerPreview({ challenge, placed }: { challenge: PlayerChallenge; placed: readonly Part[] }) {
  const parts = [...challenge.level.parts, ...placed];
  const goal = challenge.level.goals[0];
  const bounds = sceneBounds(parts, [goal]);
  const tolerance = deliveryTolerance(goal);
  return (
    <svg
      role="img"
      aria-label="Construction preview with starting parts, added parts and delivery target"
      width="100%"
      height="180"
      viewBox={[
        bounds.left - 16,
        bounds.top - 16,
        bounds.right - bounds.left + 32,
        bounds.bottom - bounds.top + 32,
      ].join(' ')}
      style={{ display: 'block', border: '1px solid currentColor', borderRadius: '8px' }}
    >
      <rect
        x={goal.x - tolerance.x}
        y={goal.y - tolerance.y}
        width={tolerance.x * 2}
        height={tolerance.y * 2}
        fill="none"
        stroke="currentColor"
        strokeDasharray="4 3"
        vectorEffect="non-scaling-stroke"
      />
      {parts.map((part) => {
        const spec = PARTS[part.kind];
        const locked = part.id.startsWith('challenge-');
        return (
          <g
            key={part.id}
            transform={'translate(' + part.x + ' ' + part.y + ') rotate(' + (part.a * 180) / Math.PI + ')'}
          >
            {spec.round ? (
              <ellipse rx={spec.w / 2} ry={spec.h / 2} fill={spec.color} />
            ) : (
              <rect x={-spec.w / 2} y={-spec.h / 2} width={spec.w} height={spec.h} rx="2" fill={spec.color} />
            )}
            {locked && <circle r="3" fill="currentColor" />}
          </g>
        );
      })}
    </svg>
  );
}
