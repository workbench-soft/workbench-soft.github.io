// Android Back on the pages of the party games. Kinetic Studio has its own rules in kinetic/native-shell.ts.
import { ROUTES } from '../site/routes.ts';
import { isNative } from './platform.ts';

const isHome = () => Object.values(ROUTES.home).includes(location.pathname.replace(/index\.html$/, ''));

/** Back closes the app from the home page. Elsewhere it goes back a page, or home when the app started here. */
export async function followBackButton(): Promise<void> {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  await App.addListener('backButton', ({ canGoBack }) => {
    if (isHome()) void App.exitApp();
    else if (canGoBack) history.back();
    else location.replace(ROUTES.home[document.documentElement.lang === 'ru' ? 'ru' : 'en']);
  });
}
