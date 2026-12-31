// Starts the AdMob plugin once and holds the ad consent.
import { reserveAdSpace } from './ad-space.ts';

let ready: Promise<typeof import('@capacitor-community/admob')> | null = null;
/** Set once the consent check says this region must offer a way to change the answer, such as the EU and the UK. */
let allowed = false;
export const adsAllowed = () => allowed;
let choicesNeeded = false;

export async function admob() {
  ready ??= (async () => {
    const mod = await import('@capacitor-community/admob');
    const kinetic = import.meta.env.PUBLIC_KINETIC_ANDROID === '1' || import.meta.env.PUBLIC_KINETIC_IOS === '1';
    if (!kinetic) await mod.AdMob.initialize();
    // A size comes with each loaded ad, and 0 when the banner goes.
    await mod.AdMob.addListener(mod.BannerAdPluginEvents.SizeChanged, ({ height }) => reserveAdSpace(height));
    // The consent form shows once in the regions that need it, such as the EU and the UK.
    let consent = await mod.AdMob.requestConsentInfo();
    if (consent.isConsentFormAvailable && consent.status === mod.AdmobConsentStatus.REQUIRED)
      consent = await mod.AdMob.showConsentForm();
    allowed = consent.canRequestAds;
    choicesNeeded = String(consent.privacyOptionsRequirementStatus) === 'REQUIRED';
    if (kinetic && allowed) await mod.AdMob.initialize();
    return mod;
  })().catch((error: unknown) => {
    // Offline at launch, the consent check fails. The next banner tries again in place of giving up for the session.
    ready = null;
    throw error;
  });
  return ready;
}

/** True when the app must show the button that changes the ad consent. */
export async function adChoicesNeeded(): Promise<boolean> {
  try {
    await admob();
    return choicesNeeded;
  } catch {
    return false;
  }
}

/** Google's form that changes or withdraws the ad consent. */
export async function showAdChoices(): Promise<void> {
  const mod = await admob();
  await mod.AdMob.showPrivacyOptionsForm();
}
