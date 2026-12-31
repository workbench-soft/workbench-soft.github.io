// AdMob in the Android and iOS apps. Debug builds and the developer's phone get Google's test ads.
import { admob, adsAllowed } from './admob-sdk.ts';
import { bannerUnit, isDebugBuild, TEST_BANNER } from './ad-unit.ts';
import { reserveAdSpace } from './ad-space.ts';
import { devAdsShown, isDevDevice, openDevLink, saveDevAdsShown } from './dev-device.ts';

let devLinks: Promise<void> | null = null;
let shown = false;
let wanted = false;
/** Counts the calls to syncBanner, so a failed show only resets `shown` when no later call changed it. */
let calls = 0;

// The unlock link can open the app or reach it while it runs. A later link drops the banner with the real unit.
function readDevLinks(): Promise<void> {
  devLinks ??= (async () => {
    const { App } = await import('@capacitor/app');
    const launch = await App.getLaunchUrl();
    if (launch) await openDevLink(launch.url);
    await App.addListener('appUrlOpen', ({ url }) => {
      void openDevLink(url).then(async (isDevLink) => {
        if (isDevLink) await resyncBanner();
      });
    });
  })().catch(() => undefined);
  return devLinks;
}

// Drops the banner, so the next one picks the unit for the developer's phone.
async function resyncBanner(): Promise<void> {
  const previous = wanted;
  await syncBanner(false);
  await syncBanner(previous);
}

/** The Show test ads box on the developer's phone. */
export function setDevAdsShown(on: boolean): void {
  saveDevAdsShown(on);
  void resyncBanner();
}

export async function syncBanner(visible: boolean): Promise<void> {
  wanted = visible;
  const call = ++calls;
  const kineticIos = import.meta.env.PUBLIC_KINETIC_IOS === '1';
  const kinetic = kineticIos || import.meta.env.PUBLIC_KINETIC_ANDROID === '1';
  if (kinetic && !visible && !shown) return;
  try {
    await readDevLinks();
    const dev = isDevDevice();
    const show = visible && (!dev || devAdsShown());
    const mod = await admob();
    if (kinetic && (call !== calls || (show && !adsAllowed()))) return;
    const platform =
      (globalThis as { Capacitor?: { getPlatform(): string } }).Capacitor?.getPlatform() === 'ios' ? 'ios' : 'android';
    if (show && !shown) {
      shown = true;
      // The banner is a native view over the page, so it would stay over the next page.
      addEventListener('pagehide', () => void mod.AdMob.removeBanner(), { once: true });
      const id = bannerUnit(platform, import.meta.env.DEV || isDebugBuild() || dev);
      await mod.AdMob.showBanner({
        adId: id,
        adSize: mod.BannerAdSize.ADAPTIVE_BANNER,
        position: mod.BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: id === TEST_BANNER[platform],
        ...(kineticIos ? { npa: true } : {}),
      }).catch((error: unknown) => {
        if (call === calls) shown = false;
        throw error;
      });
    } else if (!show && shown) {
      shown = false;
      await mod.AdMob.removeBanner();
      // The iOS plugin reports no size when it removes a banner.
      reserveAdSpace(0);
    }
  } catch {
    // No ad is fine. The game goes on without the banner.
  }
}
