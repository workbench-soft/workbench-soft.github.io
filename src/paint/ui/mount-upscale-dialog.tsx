import { connectPaintPort } from './paint-mount-lifecycle';
import { createPortal, flushSync } from 'react-dom';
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
  host.dataset.paintDialogRoot = 'upscale';
  const root = createRoot(host);
  const trigger = { current: null as HTMLElement | null };
  const show = (open: boolean) => {
    if (open) trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    flushSync(() =>
      root.render(
        <>
          {createPortal(
            <UpscaleForm
              actions={port.actions}
              modelView={port.modelView}
              feedback={port.feedback}
              settings={port.settings}
              result={port.result}
            />,
            formHost,
          )}
          <UpscaleDialog open={open} formHost={formHost} parking={parking} cancel={port.cancel} trigger={trigger} />
        </>,
      ),
    );
  };
  if (!port.register(show)) {
    root.unmount();
    parking.remove();
    host.remove();
    return;
  }
  legacy.remove();
  show(false);
  return () => {
    root.unmount();
    host.remove();
    parking.remove();
  };
}

export function installUpscaleDialog() {
  connectPaintPort(document, window, 'upscale-dialog', mount);
}
