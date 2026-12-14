import type { Browser, BrowserContext, Page } from 'playwright';
import { renderSampleStats } from './kinetic-render-samples.ts';

type TimingSample = { name: string; startMs: number; durationMs: number; interactionId?: number };
type DocumentProfile = {
  supported: string[];
  viewport: [number, number];
  dpr: number;
  observedAtMs: number;
  entries: TimingSample[];
};

export async function installCampaignProfile(context: BrowserContext) {
  await context.addInitScript(() => {
    const entries: TimingSample[] = [];
    const observers: PerformanceObserver[] = [];
    const supported = PerformanceObserver.supportedEntryTypes;
    const record = (entry: PerformanceEntry) => {
      const event = entry as PerformanceEntry & { interactionId?: number };
      entries.push({
        name: entry.entryType === 'longtask' ? 'longtask' : entry.name,
        startMs: entry.startTime,
        durationMs: entry.duration,
        interactionId: event.interactionId,
      });
    };
    for (const type of ['longtask', 'event']) {
      if (!supported.includes(type)) continue;
      const observer = new PerformanceObserver((list) => list.getEntries().forEach(record));
      observer.observe({ type, buffered: true, ...(type === 'event' ? { durationThreshold: 16 } : {}) });
      observers.push(observer);
    }
    Object.defineProperty(window, '__kineticCampaignProfile', {
      value: (): DocumentProfile => {
        for (const observer of observers) observer.takeRecords().forEach(record);
        return {
          supported: supported.filter((type) => type === 'event' || type === 'longtask'),
          viewport: [innerWidth, innerHeight],
          dpr: devicePixelRatio,
          observedAtMs: performance.now(),
          entries: [...entries],
        };
      },
    });
  });
}

export function readCampaignProfile(page: Page): Promise<DocumentProfile> {
  return page.evaluate(() => {
    const read = (window as Window & { __kineticCampaignProfile?: () => DocumentProfile }).__kineticCampaignProfile;
    if (!read) throw new Error('Missing campaign performance observer');
    return read();
  });
}

type CampaignTiming = {
  launchToReadyObservedMs: number;
  moveToSavedObservedMs: number;
  reloadToReadyObservedMs: number;
};

export function logCampaignProfiles(browser: Browser, samples: readonly CampaignTiming[]) {
  const report = {
    environment: 'headless-chromium-touch-emulation',
    sourceSha: process.env.GITHUB_SHA ?? null,
    browserVersion: browser.version(),
    network: 'local Worker, navigator.onLine=false for local projects',
    repetitions: samples.length,
    samples,
    summary: {
      launchToReadyObservedMs: renderSampleStats(samples.map((sample) => sample.launchToReadyObservedMs)),
      moveToSavedObservedMs: renderSampleStats(samples.map((sample) => sample.moveToSavedObservedMs)),
      reloadToReadyObservedMs: renderSampleStats(samples.map((sample) => sample.reloadToReadyObservedMs)),
    },
  };
  console.log('KUX09_FIRST_CAMPAIGN_PROFILE ' + JSON.stringify(report));
}
