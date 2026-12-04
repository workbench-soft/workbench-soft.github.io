import { SoundEngine } from '../src/kinetic/sound-engine.ts';
import type { SoundLevels } from '../src/kinetic/sound-engine-output.ts';
import { offlineEngineContext } from './kinetic-audio-render-context.ts';
import { offlineTimers } from './kinetic-audio-render-clock.ts';
import { initialGraphTimers } from './kinetic-audio-render-mode.ts';
import { pcmMetrics, requireAudio } from './kinetic-audio-metrics.ts';

export type RenderPlan = {
  name: string;
  seconds?: number;
  initialGraph?: boolean;
  levels?: Partial<SoundLevels>;
  actions?: { at: number; apply: (engine: SoundEngine) => void }[];
};

export async function renderProductionAudio(plan: RenderPlan) {
  const fixture = offlineEngineContext(plan.seconds ?? 0.8);
  const clock = plan.initialGraph ? initialGraphTimers() : offlineTimers(fixture.native);
  const sound = new SoundEngine(fixture.context);
  try {
    sound.setLevels({ master: 100, effects: 100, music: 0, ...plan.levels });
    sound.wake();
    sound.setRunning(true);
    for (const action of plan.actions ?? []) clock.schedule(() => action.apply(sound), action.at * 1000);
    const buffer = await fixture.native.startRendering();
    clock.check();
    const samples = buffer.getChannelData(0);
    const pcm = pcmMetrics(samples, buffer.sampleRate);
    const steady = pcmMetrics(samples, buffer.sampleRate, 0.08);
    const beforeStop = pcmMetrics(samples, buffer.sampleRate, 0.15, 0.2);
    const afterStop = pcmMetrics(samples, buffer.sampleRate, 0.32);
    sound.dispose();
    requireAudio(fixture.nodes.connected() === 0, plan.name + ': connected source after disposal');
    requireAudio(clock.pending() === 0, plan.name + ': pending production timer after disposal');
    requireAudio(pcm.peak < 0.353, plan.name + ': rendered peak ' + pcm.peak + ' exceeds the conservative gain budget');
    return {
      name: plan.name,
      sampleRate: buffer.sampleRate,
      pcm,
      steady,
      beforeStop,
      afterStop,
      nodes: { ...fixture.nodes.counts, connectedAfterDispose: fixture.nodes.connected() },
    };
  } finally {
    sound.dispose();
    clock.restore();
  }
}

export type RenderReport = Awaited<ReturnType<typeof renderProductionAudio>>;
