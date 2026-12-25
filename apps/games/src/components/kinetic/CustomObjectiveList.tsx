import type { Part } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import type { Goal } from '../../shared/machine-level-types.ts';
import { objectiveCopy } from '../../kinetic/custom-objective-copy.ts';

type Props = { parts: readonly Part[]; goals: readonly Goal[] };

// Lists objectives after the primary delivery so every reader sees the full win condition.
export function CustomObjectiveList({ parts, goals }: Props) {
  const must = goals[0]?.via;
  const copy = objectiveCopy();
  const rule = typeof must === 'string' && (
    <p lang={copy.lang}>{copy.format('mustLine', { part: partName(must, copy.lang) })}</p>
  );
  if (goals.length < 2) return rule || null;
  return (
    <div lang={copy.lang}>
      {rule}
      <p>{copy.format('also')}</p>
      <ul>
        {goals.slice(1).map((goal) => {
          const part = parts.find((candidate) => candidate.id === goal.id);
          const name = part ? partName(part.kind, copy.lang) : goal.id;
          const values = { part: name, x: Math.round(goal.x), y: Math.round(goal.y) };
          return <li key={goal.id}>{copy.format(goal.kind === 'topple' ? 'toppleLine' : 'deliverLine', values)}</li>;
        })}
      </ul>
    </div>
  );
}
