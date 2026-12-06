import { renderProductionAudio, type RenderPlan } from './kinetic-audio-render.ts';
import { requireAudio } from './kinetic-audio-metrics.ts';

export async function renderSoundFades() {
  const reports = [];
  const stops: NonNullable<RenderPlan['actions']>[number]['apply'][] = [
    (sound) => sound.setRunning(false),
    (sound) => sound.silence(),
    (sound) => sound.setLevels({ master: 100, effects: 0, music: 0 }),
  ];
  for (const [i, apply] of stops.entries()) {
    const report = await renderProductionAudio({
      name: ['pause-fade', 'mute-fade', 'channel-fade'][i],
      actions: [
        { at: 0.08, apply: (sound) => sound.setLoops([{ id: 'motor', kind: 'motor', speed: 1 }]) },
        { at: 0.25, apply },
      ],
    });
    requireAudio(report.beforeStop.rms > 0.00001, report.name + ': the loop never sounded');
    requireAudio(report.afterStop.peak < 0.000001, report.name + ': output remains audible after the fade');
    requireAudio(
      (report.pcm.lastAudibleSeconds ?? 0) > 0.28,
      report.name + ': the 40 ms fade was replaced by an early cut',
    );
    reports.push(report);
  }
  const maximum = await renderProductionAudio({
    name: 'maximum-polyphony',
    seconds: 2,
    levels: { music: 100 },
    actions: [
      {
        at: 0.08,
        apply: (sound) =>
          sound.setLoops(Array.from({ length: 4 }, (_, i) => ({ id: String(i), kind: 'fan', speed: 1 }))),
      },
      {
        at: 1.24,
        apply: (sound) => {
          for (let i = 0; i < 8; i++) sound.impact({ id: String(i), material: 'metal', level: 1 });
        },
      },
    ],
  });
  requireAudio(maximum.nodes.peakVoices === 14, 'Maximum-polyphony fixture did not exercise all 14 voices');
  requireAudio(maximum.pcm.rms > 0.00001, 'Maximum-polyphony output is silent');
  return { reports, maximum };
}
