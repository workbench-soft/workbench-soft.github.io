import { renderSoundPalette } from './kinetic-audio-render-cases.ts';
import { renderSoundChannels } from './kinetic-audio-render-channels.ts';
import { renderSoundFades } from './kinetic-audio-render-fades.ts';
import { renderSoundBudget } from './kinetic-audio-render-budget.ts';
import { timedRenderingAvailable } from './kinetic-audio-render-mode.ts';

export async function renderAudioSuite() {
  const timed = timedRenderingAvailable(OfflineAudioContext.prototype);
  return {
    palette: await renderSoundPalette(!timed),
    channels: await renderSoundChannels(!timed),
    voiceBudget: await renderSoundBudget(),
    fades: timed ? await renderSoundFades() : null,
    timedRendering: {
      supported: timed,
      reason: timed
        ? null
        : 'OfflineAudioContext.suspend/resume are unavailable; delayed fixture actions are rejected.',
      unsupportedChecks: timed ? [] : ['timed PCM fades', 'second-score-note overlap and 14-voice timed mix'],
      reference: timed ? null : 'https://bugzilla.mozilla.org/show_bug.cgi?id=1265406',
    },
    method: 'Native 48 kHz mono OfflineAudioContext; actual production engine and synthesis modules',
    limits:
      'Hardware lifecycle is adapted. Supported timed cases follow native render quanta; initial-graph cases schedule no later actions. PCM is not a speaker, headphone, or perceptual listening test.',
  };
}
