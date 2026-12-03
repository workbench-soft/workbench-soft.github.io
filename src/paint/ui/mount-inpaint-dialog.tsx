import { connectPaintPort } from './paint-mount-lifecycle';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { InpaintDialog } from './InpaintDialog';
import { InpaintForm } from './InpaintForm';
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
  host.dataset.paintDialogRoot = 'inpaint';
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
        <>
          {createPortal(<InpaintForm actions={port.actions} formState={port.formState} />, formHost)}
          <InpaintDialog
            open={next !== null}
            mode={mode}
            formHost={formHost}
            parking={parking}
            cancel={port.cancel}
            trigger={trigger}
          />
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
  show(null);
  return () => {
    root.unmount();
    host.remove();
    parking.remove();
  };
}

export function installInpaintDialog() {
  connectPaintPort(document, window, 'inpaint-dialog', mount);
}
