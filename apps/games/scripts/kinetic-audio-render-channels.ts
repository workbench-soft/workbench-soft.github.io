import { renderProductionAudio, type RenderPlan } from './kinetic-audio-render.ts';
import { ratioWithin, requireAudio } from './kinetic-audio-metrics.ts';

export async function renderSoundChannels(initialGraph = false) {
  const render = (plan: RenderPlan) => renderProductionAudio({ ...plan, initialGraph });
  const impact: RenderPlan['actions'] = [
    { at: initialGraph ? 0 : 0.08, apply: (sound) => sound.impact({ id: 'payload', material: 'metal', level: 1 }) },
  ];
  const effect = await render({ name: 'effects-reference', actions: impact });
  const music = await render({ name: 'music-reference', levels: { effects: 0, music: 100 } });
  requireAudio(music.steady.rms > 0.00001, 'The production music channel produced silence');
  const scales = [];
  for (const [name, levels, baseline, actions, expected] of [
    ['master-half', { master: 50 }, effect, impact, 0.5],
    ['effects-half', { effects: 50 }, effect, impact, 0.5],
    ['combined-quarter', { master: 50, effects: 50 }, effect, impact, 0.25],
    ['music-half', { effects: 0, music: 50 }, music, undefined, 0.5],
    ['music-master-half', { master: 50, effects: 0, music: 100 }, music, undefined, 0.5],
    ['music-effects-isolation', { effects: 0, music: 100 }, music, impact, 1],
  ] as const) {
    const report = await render({ name, levels, actions: actions ? [...actions] : undefined });
    scales.push({ report, measuredRatio: ratioWithin(report.steady.rms, baseline.steady.rms, expected, name) });
  }
  const silent = [];
  for (const [name, levels] of [
    ['effects-zero', { effects: 0 }],
    ['master-zero', { master: 0, music: 100 }],
    ['all-channels-zero', { effects: 0, music: 0 }],
  ] as const) {
    const report = await render({ name, levels, actions: impact });
    requireAudio(report.pcm.peak === 0, name + ': muted output is not silent');
    silent.push(report);
  }
  return { effect, music, scales, silent };
}
