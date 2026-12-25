import { useEffect, useRef, useState } from 'react';
import { exportOptions, initialExportValues, scaledSize, updateExportValue } from './export-values';
import type { ExportRequest, ExportValues, RegisterExportView } from './export-types';
import { translate } from './translate';
import { uiText } from './ui-text';

export function useExportDialog(register: RegisterExportView) {
  const [request, setRequest] = useState<ExportRequest | null>(null);
  const [values, setValues] = useState(initialExportValues);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const current = useRef<ExportRequest | null>(null);
  const running = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(
    () =>
      register((next) => {
        trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        current.current = next;
        running.current = false;
        setValues((previous) => ({ ...previous, ...scaledSize(next, 1) }));
        setBusy(false);
        setError('');
        setRequest(next);
      }),
    [register],
  );

  function close() {
    current.current?.close();
    current.current = null;
    running.current = false;
    setRequest(null);
    setBusy(false);
  }

  async function submit() {
    const active = current.current;
    if (!active || running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    const result = await active.submit(values.name, exportOptions(values));
    if (current.current !== active) return;
    running.current = false;
    setBusy(false);
    if (result.status === 'saved') close();
    else if (result.status === 'error') setError(translate(result.message || uiText().dialog.exportFailed).text);
  }

  function change<K extends keyof ExportValues>(key: K, value: ExportValues[K]) {
    if (request) setValues((previous) => updateExportValue(previous, key, value, request));
  }
  function scale(factor: number) {
    if (request) setValues((previous) => ({ ...previous, ...scaledSize(request, factor) }));
  }
  return { open: request !== null, values, busy, error, trigger, close, submit, change, scale };
}
