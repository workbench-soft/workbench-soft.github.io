import { afterEach, describe, it, expect, vi } from 'vitest';

const plugin = vi.hoisted(() => ({
  initialize: vi.fn<() => void>(),
  addListener: vi.fn<() => void>(),
  requestConsentInfo: vi.fn<() => Promise<Record<string, unknown>>>(),
  showConsentForm: vi.fn<() => Promise<Record<string, unknown>>>(),
  showBanner: vi.fn<() => Promise<void>>(async () => {}),
  removeBanner: vi.fn<() => Promise<void>>(async () => {}),
}));
vi.mock('@capacitor-community/admob', () => ({
  AdMob: plugin,
  AdmobConsentStatus: { REQUIRED: 'REQUIRED' },
  BannerAdPluginEvents: { SizeChanged: 'resize' },
  BannerAdSize: { ADAPTIVE_BANNER: 'adaptive' },
  BannerAdPosition: { BOTTOM_CENTER: 'bottom' },
}));
vi.mock('@capacitor/app', () => ({ App: { getLaunchUrl: async () => undefined, addListener: async () => undefined } }));

async function menu() {
  vi.stubEnv('PUBLIC_KINETIC_ANDROID', '1');
  vi.stubGlobal('addEventListener', vi.fn<() => void>());
  vi.stubGlobal('document', { documentElement: { style: { setProperty: vi.fn<() => void>() } } });
  return import('./admob.ts');
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.resetModules();
});
describe('Kinetic Android banner', () => {
  it('skips ads when consent is unavailable', async () => {
    plugin.requestConsentInfo.mockResolvedValueOnce({
      canRequestAds: false,
      status: 'REQUIRED',
      isConsentFormAvailable: false,
    });
    const { syncBanner } = await menu();
    await syncBanner(true);
    expect(plugin.showBanner).not.toHaveBeenCalled();
  });
  it('uses the consent form result and removes the banner before play', async () => {
    plugin.requestConsentInfo.mockResolvedValueOnce({
      canRequestAds: false,
      status: 'REQUIRED',
      isConsentFormAvailable: true,
    });
    plugin.showConsentForm.mockResolvedValueOnce({ canRequestAds: true });
    const { syncBanner } = await menu();
    await syncBanner(true);
    expect(plugin.showBanner).toHaveBeenCalledTimes(1);
    await syncBanner(false);
    expect(plugin.removeBanner).toHaveBeenCalledTimes(1);
  });
  it('ignores an obsolete request when the player leaves immediately', async () => {
    plugin.requestConsentInfo.mockResolvedValueOnce({ canRequestAds: true });
    const { syncBanner } = await menu();
    await Promise.all([syncBanner(true), syncBanner(false)]);
    expect(plugin.showBanner).not.toHaveBeenCalled();
  });
});
