import '../styles/kinetic/soundtrack.css';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';
import type { SoundEffects } from './sound.ts';
import { campaignSeriesFor } from '../shared/machine-campaign-series.ts';
import type { SoundtrackMode } from './soundtrack-manifest.ts';
import { SoundtrackPlayer } from './soundtrack-player.ts';
import { soundtrackControls } from './soundtrack-elements.ts';
import { keepSoundtrackOnNavigation, shouldResumeSoundtrack } from './soundtrack-navigation.ts';
import { lastMusicLevel, rememberMusicLevel, soundtrackPreferences } from './soundtrack-preferences.ts';

let player: SoundtrackPlayer | undefined;
let navigating = false;

export function selectWorkshopSoundtrack(level: number) {
  const series = campaignSeriesFor(level);
  player?.setMode(series ? `campaign:${series.id}` : 'workshop');
}

export function navigateWithSoundtrack(url: string | URL) {
  if (!delaySoundtrackNavigation(url)) location.assign(url);
}

export function delaySoundtrackNavigation(url: string | URL) {
  if (navigating) return true;
  const delay = player?.fadeForNavigation();
  if (!delay) return false;
  navigating = true;
  keepSoundtrackOnNavigation();
  setTimeout(() => location.assign(url), delay + 30);
  return true;
}

export function mountSoundtrack(mode: SoundtrackMode, anchor: HTMLElement, sound?: SoundEffects) {
  const settings = soundtrackPreferences(sound);
  const preferences = settings.values;
  const controller = new SoundtrackPlayer(mode, (playing) => sound?.setRecordedMusic(playing));
  player = controller;
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const { toggle, volume } = soundtrackControls(anchor, signal);

  let last = lastMusicLevel();
  const refresh = () => {
    const enabled = preferences.enabled && preferences.music > 0 && preferences.master > 0;
    controller.setVolume(enabled ? (preferences.music * preferences.master) / 10000 : 0);
    toggle.dataset.muted = String(!enabled);
    toggle.setAttribute('aria-pressed', String(enabled));
    volume.value = String(preferences.music);
    volume.setAttribute(
      'aria-valuetext',
      preferences.music === 0 ? workbenchControlsCopy().mutedValue : volume.value + '%',
    );
  };
  const setMusic = (next: number) => {
    if (next === 0 && preferences.music > 0) {
      last = preferences.music;
      rememberMusicLevel(last);
    }
    settings.setMusic(next);
    refresh();
    controller.unlock();
  };
  toggle.addEventListener(
    'click',
    () => {
      if (toggle.dataset.muted === 'true') return setMusic(preferences.music || last);
      setMusic(0);
    },
    { signal },
  );
  volume.addEventListener('input', () => setMusic(volume.valueAsNumber), { signal });
  const unsub = sound?.subscribe(refresh);
  const visibility = () => controller.visible(!document.hidden);
  const show = () => {
    navigating = false;
    controller.visible(!document.hidden, true);
    refresh();
  };
  const unlock = (event: Event) => {
    if (event.isTrusted) controller.unlock();
  };
  document.addEventListener('click', unlock, { capture: true, signal });
  document.addEventListener('keydown', unlock, { signal });
  document.addEventListener('visibilitychange', visibility, { signal });
  window.addEventListener('pageshow', show, { signal });
  window.addEventListener(
    'pagehide',
    (event) => {
      if (event.persisted) return controller.visible(false);
      lifetime.abort();
      controller.dispose();
      unsub?.();
      if (player === controller) player = undefined;
    },
    { signal },
  );
  show();
  if (shouldResumeSoundtrack()) controller.unlock();
}
