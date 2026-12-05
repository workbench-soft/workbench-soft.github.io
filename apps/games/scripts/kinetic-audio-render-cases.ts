import { renderProductionAudio, type RenderPlan, type RenderReport } from './kinetic-audio-render.ts';
import { requireAudio } from './kinetic-audio-metrics.ts';

export async function renderSoundPalette(initialGraph = false) {
  const reports: RenderReport[] = [];
  const at = initialGraph ? 0 : 0.08;
  const plans: RenderPlan[] = [
    ...(['wood', 'metal', 'rubber', 'glass', 'soft'] as const).map((material): RenderPlan => ({
      name: 'impact-' + material,
      actions: [{ at, apply: (sound) => sound.impact({ id: 'payload', material, level: 1 }) }],
    })),
    ...(['motor', 'fan', 'hamster', 'belt', 'wheel'] as const).map((kind): RenderPlan => ({
      name: 'device-' + kind,
      seconds: 1.6,
      actions: [{ at, apply: (sound) => sound.setLoops([{ id: 'device', kind, speed: 1 }]) }],
    })),
    ...(['click', 'signal', 'victory', 'preview'] as const).map((kind): RenderPlan => ({
      name: 'cue-' + kind,
      actions: [{ at, apply: (sound) => sound.play(kind) }],
    })),
  ];
  for (const plan of plans) {
    const report = await renderProductionAudio({ ...plan, initialGraph });
    requireAudio(report.pcm.rms > 0.00001, plan.name + ': the production graph produced silence');
    reports.push(report);
  }
  for (const family of ['impact-', 'device-']) {
    const crossings = reports.filter(({ name }) => name.startsWith(family)).map(({ pcm }) => pcm.zeroCrossings);
    requireAudio(
      new Set(crossings).size === crossings.length,
      family + ': profiles have indistinguishable pitch counts',
    );
  }
  return reports;
}
