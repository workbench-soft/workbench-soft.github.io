import { h, render } from 'preact';
import { androidAdsCopy } from './android-ads-copy.ts';
import { syncBanner, setDevAdsShown } from '../game/admob.ts';
import { adChoicesNeeded, showAdChoices } from '../game/admob-sdk.ts';
import { devAdsShown, isDevDevice } from '../game/dev-device.ts';

import { buy, offer, ownership, cachedPurchase } from './android-store.ts';
import { storeCopy } from './android-store-copy.ts';
import { App } from '@capacitor/app';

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
  let active = true;
  window.addEventListener(
    'pagehide',
    () => {
      active = false;
      void syncBanner(false);
    },
    { once: true },
  );
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload();
  });
  const store = storeCopy();
  let choices = false;
  let owned = cachedPurchase();
  let price = '';
  let status = '';
  let busy = false;
  async function refresh(mode: 'buy' | 'restore' | 'auto') {
    if (busy || !active) return;
    busy = true;
    status = '';
    draw();
    try {
      owned = await (mode === 'buy' ? buy() : ownership(mode === 'restore'));
      if (!owned && mode !== 'auto') status = mode === 'restore' ? store.empty : store.retry;
    } catch {
      if (mode !== 'auto') status = store.retry;
    } finally {
      busy = false;
    }
    if (!active) return;
    draw();
    if (!owned)
      void offer()
        .then((value) => {
          price = value;
          if (active) draw();
        })
        .catch(() => undefined);
    await syncBanner(!owned);
    if (!owned && active) {
      choices = await adChoicesNeeded();
      draw();
    }
  }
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
        owned
          ? h('output', {}, store.owned)
          : [
              price &&
                h(
                  'button',
                  { type: 'button', disabled: busy, onClick: () => void refresh('buy') },
                  store.buy + ' · ' + price,
                ),
              h('button', { type: 'button', disabled: busy, onClick: () => void refresh('restore') }, store.restore),
              h('output', { 'aria-live': 'polite' }, status),
            ],
        isDevDevice() && h('button', { type: 'button', 'aria-pressed': devAdsShown(), onClick: toggle }, copy.test),
        choices && h('button', { type: 'button', onClick: privacy }, copy.choices),
      ),
      controls,
    );
  }
  void App.addListener('resume', () => void refresh('auto'));
  await refresh('auto');
}
