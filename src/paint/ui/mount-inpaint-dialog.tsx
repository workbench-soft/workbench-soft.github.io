import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { InpaintDialog } from './InpaintDialog';
import { InpaintForm } from './InpaintForm';
import { bindUpscaleForm } from './upscale-form-binding';
import type { InpaintDialogPort, InpaintMode } from './inpaint-dialog-types';

function mount(port: InpaintDialogPort) {
  const legacy = document.getElementById('aiDialog');
  if (!(legacy instanceof HTMLDialogElement) || legacy.open) return;
  const parking = document.createElement('div');
  parking.hidden = true;
  const formHost = document.createElement('div');
  parking.append(formHost);
  const host = document.createElement('div');
  document.body.append(parking, host);
  const formRoot = createRoot(formHost);
  flushSync(() => formRoot.render(<InpaintForm />));
  const root = createRoot(host);
  const trigger = { current: null as HTMLElement | null };
  let mode: InpaintMode = { mode: 'modal' };
  const show = (next: InpaintMode | null) => {
    if (next) {
      mode = next;
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    flushSync(() =>
      root.render(
        <InpaintDialog
          open={next !== null}
          mode={mode}
          formHost={formHost}
          parking={parking}
          cancel={port.cancel}
          trigger={trigger}
        />,
      ),
    );
  };
  const form = legacy.querySelector('form');
  if (!form || !bindUpscaleForm(form, formHost, 'aiTitle') || !port.register(show)) {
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

export function installInpaintDialog() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-inpaint-dialog', { detail: mount }));
  document.addEventListener('paint:inpaint-dialog-ready', request, { once: true });
  request();
}
