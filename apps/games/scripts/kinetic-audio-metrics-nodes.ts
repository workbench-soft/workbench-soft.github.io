export function audioNodeMetrics() {
  const connected = new Set<OscillatorNode>();
  const active = new Set<OscillatorNode>();
  const counts = { oscillators: 0, gains: 0, parameterWrites: 0, peakVoices: 0 };
  const parameter = (param: AudioParam) => {
    for (const key of [
      'setValueAtTime',
      'linearRampToValueAtTime',
      'exponentialRampToValueAtTime',
      'setTargetAtTime',
      'cancelScheduledValues',
    ] as const) {
      const original = param[key];
      const wrap = (...args: number[]) => {
        counts.parameterWrites++;
        return Reflect.apply(original, param, args);
      };
      if (!Reflect.set(param, key, wrap)) throw new Error('Native AudioParam cannot be instrumented');
    }
  };
  return {
    counts,
    connected: () => connected.size,
    gain(node: GainNode) {
      counts.gains++;
      parameter(node.gain);
      return node;
    },
    oscillator(node: OscillatorNode) {
      counts.oscillators++;
      parameter(node.frequency);
      const start = node.start.bind(node);
      const connect = node.connect;
      const disconnect = node.disconnect;
      node.start = (when = 0) => {
        start(when);
        active.add(node);
        counts.peakVoices = Math.max(counts.peakVoices, active.size);
      };
      node.connect = ((...args: unknown[]) => {
        const result = Reflect.apply(connect, node, args);
        connected.add(node);
        return result;
      }) as OscillatorNode['connect'];
      node.disconnect = ((...args: unknown[]) => {
        const result = Reflect.apply(disconnect, node, args);
        connected.delete(node);
        active.delete(node);
        return result;
      }) as OscillatorNode['disconnect'];
      node.addEventListener('ended', () => active.delete(node), { once: true });
      return node;
    },
  };
}
