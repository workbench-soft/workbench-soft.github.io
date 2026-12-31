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
  const compact = doc.querySelector('.studio-layout[data-layout="compact"]');
  const close = compact?.querySelector<HTMLButtonElement>('.editor-panel:not([hidden]) button[id^="close-"]');
  if (close && close.getClientRects().length) {
    close.click();
    return 'panel';
  }
  if (doc.defaultView?.dispatchEvent(new Event('kinetic-cancel-edit', { cancelable: true })) === false) return 'edit';
  const home = doc.getElementById('kinetic-home');
  if (home instanceof HTMLAnchorElement) {
    home.click();
    return 'menu';
  }
  if (doc.getElementById('kinetic-main-menu') && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
    window.dispatchEvent(new Event('popstate'));
    return 'section';
  }
  if (canGoBack) history.back();
  else location.assign(BASE + '/');
  return canGoBack ? 'back' : 'home';
}

/** Back button and resume refresh inside the Android and iOS apps. Browsers skip it. */
export async function bindNativeShell() {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  const android = import.meta.env.PUBLIC_KINETIC_ANDROID === '1';
  const standalone = android || import.meta.env.PUBLIC_KINETIC_IOS === '1';
  if (android && import.meta.env.PUBLIC_KINETIC_DIRECT === '1') {
    void import('./android-update.ts').then(({ mountUpdates }) => mountUpdates()).catch(() => undefined);
  }
  const menu = document.getElementById('kinetic-main-menu');
  if (standalone && menu) {
    void import('./android-menu-ads.ts').then(({ mountMenuAds }) => mountMenuAds(menu)).catch(() => undefined);
  }
  await App.addListener('backButton', ({ canGoBack }) => {
    if (android && menu && !location.hash && !document.querySelector('dialog[open]')) {
      void App.minimizeApp();
    } else handleBack(canGoBack);
  });
  await App.addListener('resume', () => window.dispatchEvent(new Event('kinetic-campaign-updated')));
}
