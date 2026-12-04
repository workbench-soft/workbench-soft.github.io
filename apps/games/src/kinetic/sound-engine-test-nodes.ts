export class TestAudioParam {
  value = 1;
  readonly values: number[] = [];
  readonly operations: string[] = [];
  setValueAtTime(value: number) {
    return this.write('setValueAtTime', value);
  }
  linearRampToValueAtTime(value: number) {
    return this.write('linearRampToValueAtTime', value);
  }
  exponentialRampToValueAtTime(value: number) {
    return this.write('exponentialRampToValueAtTime', value);
  }
  setTargetAtTime(value: number) {
    return this.write('setTargetAtTime', value);
  }
  cancelScheduledValues() {
    this.operations.push('cancelScheduledValues');
    return this;
  }
  private write(operation: string, value: number) {
    this.operations.push(operation);
    this.values.push(value);
    this.value = value;
    return this;
  }
}

export class TestAudioNode {
  readonly connections = new Set<TestAudioNode>();
  connect(node: TestAudioNode) {
    this.connections.add(node);
    return node;
  }
  disconnect() {
    this.connections.clear();
  }
}

export class TestGain extends TestAudioNode {
  readonly gain = new TestAudioParam();
}

export class TestOscillator extends TestAudioNode {
  readonly frequency = new TestAudioParam();
  type: OscillatorType = 'sine';
  started = false;
  ended = false;
  startAt = 0;
  stopAt = Infinity;
  private readonly listeners: (() => void)[] = [];

  addEventListener(name: string, listener: () => void) {
    if (name === 'ended') this.listeners.push(listener);
  }
  start(time = 0) {
    this.started = true;
    this.startAt = time;
  }
  stop(time = 0) {
    this.stopAt = time;
  }
  finish() {
    if (this.ended) return;
    this.ended = true;
    for (const listener of this.listeners.splice(0)) listener();
  }
}
