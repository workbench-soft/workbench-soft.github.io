import type { Goal } from '../../shared/machine-level-types.ts';
import { deliveryTolerance } from '../../shared/machine-goal-tolerances.ts';

// Draws every objective after the primary delivery target, which the preview already shows.
export function CustomGoalMarkers({ goals }: { goals: readonly Goal[] }) {
  return (
    <>
      {goals.slice(1).map((goal) => {
        if (goal.kind === 'topple')
          return (
            <circle
              key={goal.id}
              cx={goal.x}
              cy={goal.y}
              r="40"
              fill="none"
              stroke="currentColor"
              stroke-dasharray="2 4"
              vectorEffect="non-scaling-stroke"
            />
          );
        const tolerance = deliveryTolerance(goal);
        return (
          <rect
            key={goal.id}
            x={goal.x - tolerance.x}
            y={goal.y - tolerance.y}
            width={tolerance.x * 2}
            height={tolerance.y * 2}
            fill="none"
            stroke="currentColor"
            stroke-dasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </>
  );
}
