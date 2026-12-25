import { CompoundPartIcon } from './CompoundPartIcon.tsx';
import { PARTS, type Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { sceneBounds } from '../../kinetic/viewport-fit.ts';
import { deliveryTolerance } from '../../shared/machine-goal-tolerances.ts';
import { CustomGoalMarkers } from './CustomGoalMarkers.tsx';
import { CustomObjectiveList } from './CustomObjectiveList.tsx';
import { customPlayerCopy } from './custom-player-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export function CustomPlayerPreview({ challenge, placed }: { challenge: PlayerChallenge; placed: readonly Part[] }) {
  const parts = [...challenge.level.parts, ...placed];
  const goal = challenge.level.goals[0];
  const bounds = sceneBounds(parts, challenge.level.goals);
  const area = challenge.buildArea;
  if (area) {
    bounds.left = Math.min(bounds.left, area.minX);
    bounds.top = Math.min(bounds.top, area.minY);
    bounds.right = Math.max(bounds.right, area.maxX);
    bounds.bottom = Math.max(bounds.bottom, area.maxY);
  }
  const tolerance = deliveryTolerance(goal);
  const t = customPlayerCopy();
  return (
    <>
      <CustomObjectiveList parts={challenge.level.parts} goals={challenge.level.goals} />
      {area && <p>{fill(t.area, { minX: area.minX, maxX: area.maxX, minY: area.minY, maxY: area.maxY })}</p>}
      <svg
        role="img"
        aria-label={t.preview}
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
        {area && (
          <rect
            x={area.minX}
            y={area.minY}
            width={area.maxX - area.minX}
            height={area.maxY - area.minY}
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
          />
        )}
        <rect
          x={goal.x - tolerance.x}
          y={goal.y - tolerance.y}
          width={tolerance.x * 2}
          height={tolerance.y * 2}
          fill="none"
          stroke="currentColor"
          stroke-dasharray="4 3"
          vectorEffect="non-scaling-stroke"
        />
        <CustomGoalMarkers goals={challenge.level.goals} />
        {parts.map((part) => {
          const spec = PARTS[part.kind];
          const locked = part.id.startsWith('challenge-');
          return (
            <g
              key={part.id}
              transform={'translate(' + part.x + ' ' + part.y + ') rotate(' + (part.a * 180) / Math.PI + ')'}
            >
              {spec.fixtures ? (
                <CompoundPartIcon boxes={spec.fixtures} color={spec.color} toy={spec.toy} />
              ) : spec.round ? (
                <ellipse rx={spec.w / 2} ry={spec.h / 2} fill={spec.color} />
              ) : (
                <rect x={-spec.w / 2} y={-spec.h / 2} width={spec.w} height={spec.h} rx="2" fill={spec.color} />
              )}
              {locked && <circle r="3" fill="currentColor" />}
            </g>
          );
        })}
      </svg>
    </>
  );
}
