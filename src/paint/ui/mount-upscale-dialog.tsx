import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { UpscaleDialog } from './UpscaleDialog';
import { UpscaleForm } from './UpscaleForm';
import type { UpscaleDialogPort } from './upscale-dialog-types';

function mount(port: UpscaleDialogPort) {
  const legacy = document.getElementById('upscaleDialog');
  if (!(legacy instanceof HTMLDialogElement) || legacy.open) return;
  const parking = document.createElement('div');
  parking.hidden = true;
  const formHost = document.createElement('div');
  parking.append(formHost);
  const host = document.createElement('div');
  document.body.append(parking, host);
  const formRoot = createRoot(formHost);
  flushSync(() =>
    formRoot.render(
      <UpscaleForm
        actions={port.actions}
        modelView={port.modelView}
        feedback={port.feedback}
        settings={port.settings}
        result={port.result}
      />,
    ),
  );
  const root = createRoot(host);
  const trigger = { current: null as HTMLElement | null };
  const show = (open: boolean) => {
    if (open) trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    flushSync(() =>
      root.render(
        <UpscaleDialog open={open} formHost={formHost} parking={parking} cancel={port.cancel} trigger={trigger} />,
      ),
    );
  };
  if (!port.register(show)) {
    formRoot.unmount();
    root.unmount();
    parking.remove();
    host.remove();
    return;
  }
  legacy.remove();
  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    root.unmount();
    formRoot.unmount();
    host.remove();
    parking.remove();
  }
  window.addEventListener('pagehide', dispose);
}

export function installUpscaleDialog() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-upscale-dialog', { detail: mount }));
  document.addEventListener('paint:upscale-dialog-ready', request, { once: true });
  request();
}
