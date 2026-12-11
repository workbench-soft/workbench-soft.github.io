import { useState } from 'preact/hooks';
import type { PrivateMissionEditor } from '../../shared/machine-custom-draft-import.ts';
import { readPrivateMission } from '../../kinetic/custom-mission-draft-file.ts';
import { lineageCopy } from '../../kinetic/custom-lineage-copy.ts';
import { objectiveErrorText } from '../../kinetic/custom-objective-copy.ts';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';

type Props = { revisionId: string; disabled: boolean };
// The author's own draft file holds the reference; the new draft names the selected revision.
export function CustomRevisionVersion({ revisionId, disabled }: Props) {
  const [editor, setEditor] = useState<PrivateMissionEditor>();
  const [message, setMessage] = useState('');
  const text = lineageCopy();
  async function open(file: File | undefined) {
    if (!file) return;
    try {
      const opened = await readPrivateMission(file);
      setEditor({ ...opened, options: { ...opened.options, previousRevisionId: revisionId } });
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? objectiveErrorText(error.message) : String(error));
    }
  }
  if (editor)
    return (
      <CustomMissionDraftPanel design={editor.design} initial={editor.options} onClose={() => setEditor(undefined)} />
    );
  return (
    <div lang={text.lang}>
      <label>
        {text.open}
        <input
          type="file"
          accept=".json,application/json"
          disabled={disabled}
          onChange={(event) => void open(event.currentTarget.files?.[0])}
        />
      </label>
      <output aria-live="polite">{message}</output>
    </div>
  );
}
