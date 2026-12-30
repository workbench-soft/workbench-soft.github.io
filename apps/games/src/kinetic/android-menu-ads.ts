import { syncBanner, setDevAdsShown } from '../game/admob.ts';
import { adChoicesNeeded, showAdChoices } from '../game/admob-sdk.ts';
import { devAdsShown, isDevDevice } from '../game/dev-device.ts';

export async function mountMenuAds(menu: HTMLElement) {
  const controls = document.createElement('div');
  controls.className = 'main-menu';
  controls.style.paddingBottom = 'calc(var(--ad-space, 0px) + 24px)';
  menu.after(controls);
  const ru = menu.querySelector('[lang]')?.getAttribute('lang') === 'ru';
  const button = (label: string, action: () => void) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.addEventListener('click', action);
    controls.append(node);
    return node;
  };
  window.addEventListener('pagehide', () => void syncBanner(false), { once: true });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload();
  });
  await syncBanner(true);
  if (isDevDevice()) {
    const toggle = button(ru ? 'Тестовая реклама' : 'Show test ads', () => {
      setDevAdsShown(!devAdsShown());
      toggle.setAttribute('aria-pressed', String(devAdsShown()));
    });
    toggle.setAttribute('aria-pressed', String(devAdsShown()));
  }
  if (await adChoicesNeeded()) {
    button(ru ? 'Настройки рекламы' : 'Ad privacy choices', () => {
      void syncBanner(false)
        .then(showAdChoices)
        .then(() => location.reload())
        .catch(() => undefined);
    });
  }
}
