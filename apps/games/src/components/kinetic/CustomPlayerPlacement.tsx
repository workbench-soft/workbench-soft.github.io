import { useState } from 'preact/hooks';
import { FULL_BUILD_AREA } from '../../shared/machine-custom-build-area.ts';
import { PARTS, type Kind, type Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { customPlayerCopy } from './custom-player-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = {
  challenge: PlayerChallenge;
  placed: readonly Part[];
  editing?: Part;
  onPlace: (part: Omit<Part, 'id'>, id?: string) => boolean;
  onCancel: () => void;
};
export function CustomPlayerPlacement({ challenge, placed, editing, onPlace, onCancel }: Props) {
  const available = (Object.keys(challenge.level.inventory) as Kind[]).map((kind) => ({
    kind,
    remaining:
      (challenge.level.inventory[kind] ?? 0) -
      placed.filter((part) => part.kind === kind && part.id !== editing?.id).length,
  }));
  const [kind, setKind] = useState<Kind | ''>(
    editing?.kind ?? available.find((item) => item.remaining > 0)?.kind ?? '',
  );
  const goal = challenge.level.goals[0];
  const t = customPlayerCopy();
  const { minX, minY, maxX, maxY } = challenge.buildArea ?? FULL_BUILD_AREA;
  const [x, setX] = useState(editing?.x ?? Math.min(maxX, Math.max(minX, goal.x)));
  const [y, setY] = useState(editing?.y ?? Math.min(maxY, Math.max(minY, goal.y)));
  const [angle, setAngle] = useState(((editing?.a ?? 0) * 180) / Math.PI);
  const permitted =
    (editing !== undefined || placed.length < challenge.level.budget) &&
    available.some((item) => item.kind === kind && item.remaining > 0);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (kind && permitted && onPlace({ kind, x, y, a: (angle * Math.PI) / 180 }, editing?.id)) onCancel();
      }}
    >
      <label>
        {t.partType}
        <select required value={kind} onChange={(event) => setKind(event.currentTarget.value as Kind | '')}>
          <option value="">{t.choose}</option>
          {available.map((item) => (
            <option key={item.kind} value={item.kind} disabled={item.remaining <= 0}>
              {fill(t.available, { part: PARTS[item.kind].name, n: item.remaining })}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.partX}
        <input
          type="number"
          required
          min={minX}
          max={maxX}
          step="any"
          value={Number.isFinite(x) ? x : ''}
          onInput={(event) => setX(event.currentTarget.valueAsNumber)}
        />
      </label>
      <label>
        {t.partY}
        <input
          type="number"
          required
          min={minY}
          max={maxY}
          step="any"
          value={Number.isFinite(y) ? y : ''}
          onInput={(event) => setY(event.currentTarget.valueAsNumber)}
        />
      </label>
      <label>
        {t.rotation}
        <input
          type="number"
          required
          min={-360}
          max={360}
          step="any"
          value={Number.isFinite(angle) ? angle : ''}
          onInput={(event) => setAngle(event.currentTarget.valueAsNumber)}
        />
      </label>
      <div class="campaign-actions">
        <button type="submit" disabled={!permitted || ![x, y, angle].every(Number.isFinite)}>
          {editing ? t.apply : t.add}
        </button>
        {editing && (
          <button type="button" onClick={onCancel}>
            {t.cancelEdit}
          </button>
        )}
      </div>
    </form>
  );
}
