import { useState } from 'preact/hooks';
import type { SavedBackup } from '../../kinetic/blueprint-backup-storage.ts';
import { BlueprintPreview } from './BlueprintPreview.tsx';
import { localDraftsCopy } from './local-drafts-copy.ts';

type Props = {
  backups: SavedBackup[];
  disabled: boolean;
  canCopy: boolean;
  onCreate: (name: string, source?: SavedBackup | 'current') => Promise<void>;
  act: (action: () => Promise<void>) => Promise<void>;
};
export function LocalDraftCreation(p: Props) {
  const t = localDraftsCopy();
  const [source, setSource] = useState('');
  const [name, setName] = useState(t.defaultName);
  const selected = p.backups.find((backup) => backup.id === source);
  return (
    <>
      <label>
        {t.projectName}
        <input maxLength={80} value={name} onInput={(event) => setName(event.currentTarget.value)} />
      </label>
      <button type="button" disabled={p.disabled || !name.trim()} onClick={() => void p.act(() => p.onCreate(name))}>
        {t.newSandbox}
      </button>
      <button
        type="button"
        disabled={p.disabled || !p.canCopy || !name.trim()}
        onClick={() => void p.act(() => p.onCreate(name, 'current'))}
      >
        {t.copyCurrent}
      </button>
      <label>
        {t.backupToEdit}
        <select
          aria-label={t.backupToEdit}
          value={source}
          disabled={p.disabled}
          onChange={(event) => setSource(event.currentTarget.value)}
        >
          <option value="">{t.chooseBackup}</option>
          {p.backups.map((backup) => (
            <option key={backup.id} value={backup.id}>
              {backup.backup.name}
            </option>
          ))}
        </select>
      </label>
      {selected && <BlueprintPreview backup={selected.backup} />}
      <button
        type="button"
        disabled={p.disabled || !selected}
        onClick={() => void p.act(() => p.onCreate(name, selected))}
      >
        {t.editBackup}
      </button>
    </>
  );
}
