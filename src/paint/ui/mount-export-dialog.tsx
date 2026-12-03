import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ExportDialog } from './ExportDialog';
import type { RegisterExportView } from './export-types';

export function installExportDialog() {
  function mount(register: RegisterExportView) {
    const legacy = document.getElementById('exportDialog');
    if (!(legacy instanceof HTMLDialogElement)) return;
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => root.render(<ExportDialog register={register} />));
    legacy.remove();
    function dispose(event: PageTransitionEvent) {
      if (event.persisted) return;
      window.removeEventListener('pagehide', dispose);
      root.unmount();
      host.remove();
    }
    window.addEventListener('pagehide', dispose);
  }
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-export-view', { detail: mount }));
  document.addEventListener('paint:export-view-ready', request, { once: true });
  request();
}
