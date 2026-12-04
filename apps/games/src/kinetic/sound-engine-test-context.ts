import { TestAudioNode, TestGain, TestOscillator } from './sound-engine-test-nodes.ts';

export class TestAudioContext {
  currentTime = 0;
  state: AudioContextState = 'running';
  readonly destination = new TestAudioNode();
  readonly gains: TestGain[] = [];
  readonly oscillators: TestOscillator[] = [];
  resumes = 0;
  suspends = 0;
  closes = 0;
  failGain = false;
  resumeAction?: () => Promise<void>;
  suspendAction?: () => Promise<void>;
  createGain() {
    if (this.failGain) throw new Error('No audio resources');
    const gain = new TestGain();
    this.gains.push(gain);
    return gain;
  }
  createOscillator() {
    const oscillator = new TestOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  }
  resume() {
    this.resumes++;
    if (this.resumeAction) return this.resumeAction();
    this.state = 'running';
    return Promise.resolve();
  }
  suspend() {
    this.suspends++;
    if (this.suspendAction) return this.suspendAction();
    this.state = 'suspended';
    return Promise.resolve();
  }
  close() {
    this.closes++;
    this.state = 'closed';
    return Promise.resolve();
  }
  advance(seconds: number) {
    this.currentTime += seconds;
    for (const voice of this.oscillators) if (voice.stopAt <= this.currentTime) voice.finish();
  }
  active() {
    return this.oscillators.filter((voice) => voice.started && !voice.ended && voice.connections.size);
  }
  api() {
    return this as unknown as AudioContext;
  }
}

export function deferred() {
  let finish!: () => void;
  const promise = new Promise<void>((resolve) => {
    finish = resolve;
  });
  return { promise, finish };
}
