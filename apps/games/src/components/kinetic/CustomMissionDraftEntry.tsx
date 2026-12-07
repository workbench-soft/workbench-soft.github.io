import { useState } from 'preact/hooks';
import type { Blueprint } from '../../shared/machine.ts';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';

export function CustomMissionDraftEntry({ snapshot }: { snapshot: () => Blueprint | undefined }) {
  const [design, setDesign] = useState<Blueprint>();
  const [message, setMessage] = useState('');
  function capture() {
    const current = snapshot();
    if (!current || current.links.length) {
      setMessage('Open an editable free workshop without connections and stop the simulation first.');
      return;
    }
    setMessage('');
    setDesign(current);
  }
  return (
    <>
      {!design && (
        <button type="button" onClick={capture}>
          Create private delivery mission
        </button>
      )}
      {message && <output aria-live="polite">{message}</output>}
      {design && <CustomMissionDraftPanel design={design} onClose={() => setDesign(undefined)} />}
    </>
  );
}
