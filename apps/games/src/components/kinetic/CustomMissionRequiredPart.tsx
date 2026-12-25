import { PARTS, type Blueprint, type Kind } from '../../shared/machine.ts';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { objectiveCopy } from '../../kinetic/custom-objective-copy.ts';
import { partName } from '../../kinetic/part-name.ts';

type Props = { design: Blueprint; options: CustomDraftOptions; onChange: (kind: Kind | undefined) => void };

/** The optional required action of a mission: a part the player places and the payload must touch. */
export function CustomMissionRequiredPart({ design, options, onChange }: Props) {
  const copy = objectiveCopy();
  const { targetId, lockedIds, extraGoals = [], requiredKind } = options;
  const starting = new Set([targetId, ...lockedIds, ...extraGoals.map((goal) => goal.partId)]);
  const kinds = new Set(design.parts.filter((part) => !starting.has(part.id)).map((part) => part.kind));
  if (requiredKind) kinds.add(requiredKind);
  return (
    <label lang={copy.lang}>
      {copy.format('must')}
      <select
        value={requiredKind ?? ''}
        onChange={(event) => {
          const { value } = event.currentTarget;
          onChange(Object.hasOwn(PARTS, value) ? (value as Kind) : undefined);
        }}
      >
        <option value="">{copy.format('mustNone')}</option>
        {[...kinds].map((kind) => (
          <option key={kind} value={kind}>
            {partName(kind)}
          </option>
        ))}
      </select>
    </label>
  );
}
