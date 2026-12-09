import { useState } from 'preact/hooks';
import { GROUP_NAME_LIMIT } from '../../shared/machine-part-groups.ts';
import type { SavedGroupsModel } from '../../kinetic/saved-groups-model.ts';
import { savedGroupsCopy } from '../../kinetic/saved-groups-copy.ts';

type Props = {
  model: SavedGroupsModel;
  onMember: (id: string) => void;
  onSelect: (id: string) => void;
  onCreate: (name: string) => boolean;
  onRemove: (id: string) => void;
};

export function SavedGroups({ model, onMember, onSelect, onCreate, onRemove }: Props) {
  const copy = savedGroupsCopy();
  const [name, setName] = useState('');
  const active = model.active || model.member;
  const description = model.editable ? undefined : 'saved-groups-unavailable';
  return (
    <div class="saved-groups" lang={copy.lang}>
      {model.groups.length > 0 && (
        <>
          <label class="picker-label" htmlFor="saved-groups-picker">
            {copy.label}
          </label>
          <select
            id="saved-groups-picker"
            value={model.active}
            onChange={(event) => onSelect(event.currentTarget.value)}
          >
            <option value="">{copy.choose}</option>
            {model.groups.map((group, index) => (
              <option key={group.id} value={group.id}>
                {group.name ?? copy.group + ' ' + (index + 1)}
              </option>
            ))}
          </select>
        </>
      )}
      {active && (
        <>
          <label class="picker-label" htmlFor="saved-group-member">
            {copy.editMember}
          </label>
          <select
            id="saved-group-member"
            value={model.member ? model.ids[0] : ''}
            onChange={(event) => onMember(event.currentTarget.value)}
          >
            <option value="" disabled>
              {copy.editMember}
            </option>
            {model.options.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </>
      )}
      {model.canGroup && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (onCreate(name)) setName('');
          }}
        >
          <label class="picker-label" htmlFor="saved-group-name">
            {copy.name}
          </label>
          <input
            id="saved-group-name"
            value={name}
            maxLength={GROUP_NAME_LIMIT}
            onInput={(event) => setName(event.currentTarget.value)}
          />
          <button disabled={!model.editable} aria-describedby={description}>
            {copy.create}
          </button>
        </form>
      )}
      {active && (
        <button disabled={!model.editable} aria-describedby={description} onClick={() => onRemove(active)}>
          {copy.remove}
        </button>
      )}
      {(active || model.canGroup) && !model.editable && <p id="saved-groups-unavailable">{copy.unavailable}</p>}
    </div>
  );
}
