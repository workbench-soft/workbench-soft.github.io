import type { PresenceIdentity } from '../collaboration/presence-types';

export function SharedIdentityFields({
  value,
  change,
  disabled,
}: {
  value: PresenceIdentity;
  change: (identity: PresenceIdentity) => void;
  disabled: boolean;
}) {
  return (
    <fieldset className="shared-identity" disabled={disabled}>
      <legend>Your presence</legend>
      <label>
        Display name
        <input
          type="text"
          value={value.name}
          onChange={(event) => change({ ...value, name: event.currentTarget.value })}
          autoComplete="off"
          maxLength={80}
          required
        />
      </label>
      <label>
        Cursor color
        <input
          type="color"
          value={value.color}
          onChange={(event) => change({ ...value, color: event.currentTarget.value })}
        />
      </label>
      <p className="guide">Other participants see this name, color, cursor and live drawing preview.</p>
    </fieldset>
  );
}
