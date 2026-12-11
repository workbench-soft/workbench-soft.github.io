import { PARTS, type Blueprint } from '../../shared/machine.ts';
import { CUSTOM_EXTRA_GOAL_LIMIT, type CustomExtraGoal } from '../../shared/machine-custom-goals.ts';
import { objectiveCopy } from '../../kinetic/custom-objective-copy.ts';
import { partName } from '../../kinetic/part-name.ts';

type Props = {
  design: Blueprint;
  target: string;
  goals: readonly CustomExtraGoal[];
  onChange: (goals: CustomExtraGoal[] | undefined) => void;
};

const retype = (goal: CustomExtraGoal, kind: string): CustomExtraGoal =>
  kind === 'deliver' ? { kind, partId: goal.partId, x: 480, y: 320 } : { kind: 'topple', partId: goal.partId };

// Shared rules validate each choice again; the form only offers loose starting parts.
export function CustomMissionObjectives({ design, target, goals, onChange }: Props) {
  const copy = objectiveCopy();
  const loose = design.parts.filter((part) => !PARTS[part.kind].fixed && part.id !== target);
  const set = (next: CustomExtraGoal[]) => onChange(next.length ? next : undefined);
  const replace = (index: number, goal: CustomExtraGoal) => set(goals.map((old, i) => (i === index ? goal : old)));
  return (
    <fieldset lang={copy.lang}>
      <legend>{copy.format('legend')}</legend>
      <p>{copy.format('help')}</p>
      {goals.map((goal, index) => {
        const n = index + 1;
        return (
          <div key={goal.partId || 'pending'} class="campaign-actions">
            <label>
              {copy.format('kind', { n })}
              <select value={goal.kind} onChange={(event) => replace(index, retype(goal, event.currentTarget.value))}>
                <option value="deliver">{copy.format('deliver')}</option>
                <option value="topple">{copy.format('topple')}</option>
              </select>
            </label>
            <label>
              {copy.format('part', { n })}
              <select
                value={goal.partId}
                onChange={(event) => replace(index, { ...goal, partId: event.currentTarget.value })}
              >
                <option value="">{copy.format('choose')}</option>
                {loose
                  .filter((part) => part.id === goal.partId || !goals.some((other) => other.partId === part.id))
                  .map((part) => (
                    <option key={part.id} value={part.id}>
                      {partName(part.kind)} ({Math.round(part.x)}, {Math.round(part.y)})
                    </option>
                  ))}
              </select>
            </label>
            {goal.kind === 'deliver' &&
              (['x', 'y'] as const).map((axis) => (
                <label key={axis}>
                  {copy.format(axis === 'x' ? 'destX' : 'destY', { n })}
                  <input
                    type="number"
                    step="1"
                    value={goal[axis]}
                    onInput={(event) => replace(index, { ...goal, [axis]: event.currentTarget.valueAsNumber })}
                  />
                </label>
              ))}
            <button type="button" onClick={() => set(goals.filter((_, i) => i !== index))}>
              {copy.format('remove', { n })}
            </button>
          </div>
        );
      })}
      {goals.length < CUSTOM_EXTRA_GOAL_LIMIT && goals.every((goal) => goal.partId) && (
        <button type="button" onClick={() => set([...goals, { kind: 'topple', partId: '' }])}>
          {copy.format('add')}
        </button>
      )}
    </fieldset>
  );
}
