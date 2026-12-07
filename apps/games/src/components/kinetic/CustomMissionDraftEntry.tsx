import { useEffect, useRef, useState } from 'preact/hooks';
import type { Blueprint } from '../../shared/machine.ts';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { readPrivateMission } from '../../kinetic/custom-mission-draft-file.ts';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';

type Editor = { design: Blueprint; options?: CustomDraftOptions };

export function CustomMissionDraftEntry({ snapshot }: { snapshot?: () => Blueprint | undefined }) {
  const [editor, setEditor] = useState<Editor>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<object | undefined>(undefined);
  const createButton = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<'create' | 'import' | undefined>(undefined);
  useEffect(
    () => () => {
      pending.current = undefined;
    },
    [],
  );
  useEffect(() => {
    if (editor || !returnFocus.current) return;
    (returnFocus.current === 'create' ? createButton.current : fileInput.current)?.focus();
    returnFocus.current = undefined;
  }, [editor]);

  function capture() {
    if (pending.current) return;
    const current = snapshot?.();
    if (!current || current.links.length) {
      setMessage('Open an editable free workshop without connections and stop the simulation first.');
      return;
    }
    setMessage('');
    returnFocus.current = 'create';
    setEditor({ design: current });
  }

  async function reopen(file: File) {
    if (pending.current) return;
    const request = {};
    pending.current = request;
    setBusy(true);
    setMessage('Reading private mission draft…');
    try {
      const next = await readPrivateMission(file);
      if (pending.current !== request) return;
      returnFocus.current = 'import';
      setMessage('');
      setEditor(next);
    } catch (error) {
      if (pending.current === request)
        setMessage(error instanceof Error ? error.message : 'Unable to reopen private mission.');
    } finally {
      if (pending.current === request) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }

  return (
    <>
      {!editor && (
        <div class="campaign-actions">
          {snapshot && (
            <button ref={createButton} type="button" disabled={busy} onClick={capture}>
              Create private delivery mission
            </button>
          )}
          <label>
            Reopen private mission draft
            <input
              ref={fileInput}
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                if (file) void reopen(file);
              }}
            />
          </label>
        </div>
      )}
      {message && <output aria-live="polite">{message}</output>}
      {editor && (
        <CustomMissionDraftPanel design={editor.design} initial={editor.options} onClose={() => setEditor(undefined)} />
      )}
    </>
  );
}
