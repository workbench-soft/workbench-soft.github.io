import { POLICY_AREAS, type PolicyPatch, type RoomPolicy } from '../../shared/machine-room-policy.ts';
import { roomPolicyCopy } from '../../kinetic/room-policy-copy.ts';

type Props = { policy: RoomPolicy; owner: boolean; onChange: (patch: PolicyPatch) => void };

/** The owner's choice of who may run, reset and change the mission. Others read the rules. */
export function RoomPolicyControls({ policy, owner, onChange }: Props) {
  const copy = roomPolicyCopy();
  return (
    <fieldset class="room-policy" lang={copy.lang}>
      <legend>{copy.title}</legend>
      {POLICY_AREAS.map((area) => (
        <label key={area}>
          <span>{copy.areas[area]}</span>
          <select
            value={policy[area]}
            disabled={!owner}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (value === 'editors' || value === 'owner') onChange({ [area]: value });
            }}
          >
            <option value="editors">{copy.scopes.editors}</option>
            <option value="owner">{copy.scopes.owner}</option>
          </select>
        </label>
      ))}
    </fieldset>
  );
}
