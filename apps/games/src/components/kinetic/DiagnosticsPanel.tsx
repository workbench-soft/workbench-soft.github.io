import { useState } from 'preact/hooks';
import { diagnosticsCopy } from '../../kinetic/diagnostics-copy.ts';

type Props = { build: () => Promise<string>; write: (text: string) => Promise<void>; locale?: string };

// One button: it shows each step, and on a blocked clipboard it shows the text to copy by hand.
export function DiagnosticsPanel({ build, write, locale }: Props) {
  const copy = diagnosticsCopy(locale);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  async function run() {
    setBusy(true);
    setManual('');
    setStatus(copy.copying);
    let text = '';
    try {
      text = await build();
      await write(text);
      setStatus(copy.copied);
    } catch {
      setManual(text);
      setStatus(copy.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section class="field diagnostics-panel" aria-labelledby="diagnostics-title" lang={copy.lang}>
      <h3 id="diagnostics-title">{copy.title}</h3>
      <p id="diagnostics-hint">{copy.hint}</p>
      <button type="button" onClick={run} disabled={busy} aria-describedby="diagnostics-hint">
        {copy.copy}
      </button>
      <output aria-live="polite">{status}</output>
      {manual && (
        <textarea readOnly rows={6} aria-label={copy.report} value={manual} onFocus={(e) => e.currentTarget.select()} />
      )}
    </section>
  );
}
