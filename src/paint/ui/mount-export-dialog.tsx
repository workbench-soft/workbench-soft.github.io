import { connectPaintPort } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ExportDialog } from './ExportDialog';
import type { RegisterExportView } from './export-types';

export function installExportDialog() {
  function mount(register: RegisterExportView) {
    const legacy = document.getElementById('exportDialog');
    if (!(legacy instanceof HTMLDialogElement) || legacy.open) return;
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => root.render(<ExportDialog register={register} />));
    legacy.remove();
    return () => {
      root.unmount();
      host.remove();
    };
  }
  connectPaintPort(document, window, 'export-view', mount);
}
