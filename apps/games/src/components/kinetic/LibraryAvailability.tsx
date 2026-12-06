import type { LibraryFilter } from '../../kinetic/library-model.ts';

type Props = { filter: LibraryFilter; hasUnavailable: boolean; onFilter: (next: LibraryFilter) => void };

export function LibraryAvailability({ filter, hasUnavailable, onFilter }: Props) {
  const choices = [
    { key: 'availableOnly', other: 'showUnavailable', label: 'Available only', visible: true },
    { key: 'showUnavailable', other: 'availableOnly', label: 'Show unavailable parts', visible: hasUnavailable },
  ] as const;
  return (
    <>
      {choices.map(
        ({ key, other, label, visible }) =>
          visible && (
            <label class="available-filter" key={key}>
              <input
                type="checkbox"
                checked={filter[key]}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  onFilter({ ...filter, [key]: checked, [other]: checked ? false : filter[other] });
                }}
              />
              {label}
            </label>
          ),
      )}
    </>
  );
}
