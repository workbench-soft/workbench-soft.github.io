import { h, render } from 'preact';
import { androidAdsCopy } from './android-ads-copy.ts';
import { syncBanner, setDevAdsShown } from '../game/admob.ts';
import { adChoicesNeeded, showAdChoices } from '../game/admob-sdk.ts';
import { devAdsShown, isDevDevice } from '../game/dev-device.ts';

const privacy = () => {
  void syncBanner(false)
    .then(showAdChoices)
    .then(() => location.reload())
    .catch(() => undefined);
};

export async function mountMenuAds(menu: HTMLElement) {
  const controls = document.createElement('div');
  controls.style.paddingBottom = 'calc(var(--ad-space, 0px) + 24px)';
  menu.after(controls);
  window.addEventListener('pagehide', () => void syncBanner(false), { once: true });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload();
  });
  await syncBanner(true);
  const choices = await adChoicesNeeded();
  const copy = androidAdsCopy();
  function draw() {
    const toggle = () => {
      setDevAdsShown(!devAdsShown());
      draw();
    };
    render(
      h(
        'div',
        { class: 'main-menu', lang: copy.lang },
        isDevDevice() && h('button', { type: 'button', 'aria-pressed': devAdsShown(), onClick: toggle }, copy.test),
        choices && h('button', { type: 'button', onClick: privacy }, copy.choices),
      ),
      controls,
    );
  }
  if (choices || isDevDevice()) draw();
}
