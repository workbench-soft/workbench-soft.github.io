import type { LibraryFilter } from '../../kinetic/library-model.ts';
import { libraryCopy } from './library-copy.ts';

type Props = { filter: LibraryFilter; hasUnavailable: boolean; onFilter: (next: LibraryFilter) => void };

export function LibraryAvailability({ filter, hasUnavailable, onFilter }: Props) {
  const t = libraryCopy();
  const choices = [
    { key: 'availableOnly', other: 'showUnavailable', label: t.availableOnly, visible: true },
    { key: 'showUnavailable', other: 'availableOnly', label: t.showUnavailable, visible: hasUnavailable },
  ] as const;
  return (
    <>
      {choices.map(
        ({ key, other, label, visible }) =>
          visible && (
            <label class="available-filter" key={key} lang={t.lang}>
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
