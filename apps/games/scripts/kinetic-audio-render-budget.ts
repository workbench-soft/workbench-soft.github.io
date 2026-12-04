import { renderProductionAudio, type RenderPlan } from './kinetic-audio-render.ts';
import { requireAudio } from './kinetic-audio-metrics.ts';

type Action = NonNullable<RenderPlan['actions']>[number]['apply'];
const impacts: Action = (sound) => {
  for (let i = 0; i < 10; i++) sound.impact({ id: String(i), material: 'metal', level: 1 });
};
const loops: Action = (sound) => {
  sound.setLoops(Array.from({ length: 6 }, (_, i) => ({ id: String(i), kind: 'fan', speed: 1 })));
};

export async function renderSoundBudget() {
  const reports = [];
  for (const [name, apply, music, expectedVoices] of [
    ['initial-effects-overload', impacts, 0, 8],
    ['initial-devices-overload', loops, 0, 4],
    [
      'initial-mixed-overload',
      (sound) => {
        loops(sound);
        impacts(sound);
      },
      100,
      13,
    ],
  ] satisfies [string, Action, number, number][]) {
    const report = await renderProductionAudio({
      name,
      initialGraph: true,
      levels: { music },
      actions: [{ at: 0, apply }],
    });
    requireAudio(report.nodes.peakVoices === expectedVoices, name + ': native voice budget was not enforced');
    requireAudio(report.pcm.rms > 0.00001, name + ': the production graph produced silence');
    reports.push(report);
  }
  const silent = [];
  for (const [name, apply] of [
    [
      'initial-paused-loop',
      (sound) => {
        loops(sound);
        sound.setRunning(false);
      },
    ],
    [
      'initial-effects-zero',
      (sound) => {
        loops(sound);
        impacts(sound);
        sound.setLevels({ master: 100, effects: 0, music: 0 });
      },
    ],
  ] satisfies [string, Action][]) {
    const report = await renderProductionAudio({
      name,
      initialGraph: true,
      levels: { music: 100 },
      actions: [{ at: 0, apply }],
    });
    requireAudio(report.pcm.peak === 0, name + ': stopping before the first render quantum emitted audio');
    silent.push(report);
  }
  return {
    reports,
    silent,
    method: 'Initial graph overloads: 10 impacts, 6 devices, then both with the first production music note',
    limits:
      'The initial mixed graph overlaps 8 effects, 4 devices and 1 music note. The second music note needs timed rendering.',
  };
}
