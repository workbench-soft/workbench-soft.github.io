import { isNative } from '../game/platform.ts';
import { BASE } from '../shared/paths.ts';

type Closable = HTMLDialogElement & { requestClose?: () => void };

/** Android Back: close the top open dialog first, then go back a page, then return to the Games home. */
export function handleBack(canGoBack: boolean, doc: Document = document) {
  const open = [...doc.querySelectorAll<Closable>('dialog[open]')].at(-1);
  if (open) {
    if (open.requestClose) open.requestClose();
    else open.close();
    return 'dialog';
  }
  if (canGoBack) history.back();
  else location.assign(BASE + '/');
  return canGoBack ? 'back' : 'home';
}

/** Back button and resume refresh inside the Android and iOS apps. Browsers skip it. */
export async function bindNativeShell() {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  await App.addListener('backButton', ({ canGoBack }) => void handleBack(canGoBack));
  await App.addListener('resume', () => window.dispatchEvent(new Event('kinetic-campaign-updated')));
}
