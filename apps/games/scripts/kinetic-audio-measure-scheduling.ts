import { SoundEngine } from '../src/kinetic/sound-engine.ts';
import { offlineEngineContext } from './kinetic-audio-render-context.ts';
import { measuredTimers } from './kinetic-audio-measure-timers.ts';
import { requireAudio, schedulingMetrics } from './kinetic-audio-metrics.ts';

function measureBatches(action: (index: number) => void) {
  const samples: number[] = [];
  for (let batch = 0; batch < 30; batch++) {
    const start = performance.now();
    for (let frame = 0; frame < 50; frame++) action(batch * 50 + frame);
    samples.push((performance.now() - start) / 50);
  }
  return schedulingMetrics(samples);
}

export async function measureScheduling() {
  const fixture = offlineEngineContext(1);
  const sound = new SoundEngine(fixture.context);
  const levels = { master: 100, effects: 100, music: 0 };
  const loops = ['motor', 'fan', 'hamster', 'wheel'].map((kind, index) => ({
    id: 'steady-' + index,
    kind: kind as 'motor' | 'fan' | 'hamster' | 'wheel',
    speed: 1,
  }));
  const frame = () => {
    sound.setLevels(levels);
    sound.setRunning(true);
    sound.wake();
    sound.setLoops(loops.map((loop) => ({ ...loop })));
  };
  try {
    for (let index = 0; index < 150; index++) frame();
    const before = { ...fixture.nodes.counts };
    const steady = measureBatches(frame);
    const unchanged = {
      frames: 1500,
      parameterWrites: fixture.nodes.counts.parameterWrites - before.parameterWrites,
      oscillatorAllocations: fixture.nodes.counts.oscillators - before.oscillators,
      gainAllocations: fixture.nodes.counts.gains - before.gains,
      ...steady,
    };
    const changeLevel = (index: number) => sound.setLevels({ ...levels, effects: index % 2 ? 50 : 100 });
    for (let index = 0; index < 150; index++) changeLevel(index);
    const controls = measureBatches(changeLevel);
    sound.dispose();
    requireAudio(fixture.nodes.connected() === 0, 'Scheduling fixture retained a connected source');
    return { unchanged, changedLevel: { operations: 1500, ...controls }, muted: await measureMuted() };
  } finally {
    sound.dispose();
  }
}

async function measureMuted() {
  const fixture = offlineEngineContext(1, 'suspended');
  const timers = measuredTimers();
  const sound = new SoundEngine(fixture.context);
  try {
    sound.silence();
    await timers.flush();
    const before = timers.count();
    for (let index = 0; index < 150; index++) {
      sound.silence();
      await timers.flush();
    }
    return { frames: 150, suspensionTimers: timers.count() - before };
  } finally {
    sound.dispose();
    timers.restore();
  }
}
