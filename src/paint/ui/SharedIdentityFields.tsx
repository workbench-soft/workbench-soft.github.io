import type { PresenceIdentity } from '../collaboration/presence-types';
import { uiText } from './ui-text';

export function SharedIdentityFields({
  value,
  change,
  disabled,
}: {
  value: PresenceIdentity;
  change: (identity: PresenceIdentity) => void;
  disabled: boolean;
}) {
  const { room } = uiText();
  return (
    <fieldset className="shared-identity" disabled={disabled}>
      <legend>{room.presence}</legend>
      <label>
        {room.displayName}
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
        {room.cursorColor}
        <input
          type="color"
          value={value.color}
          onChange={(event) => change({ ...value, color: event.currentTarget.value })}
        />
      </label>
      <p className="guide">{room.presenceHelp}</p>
    </fieldset>
  );
}
