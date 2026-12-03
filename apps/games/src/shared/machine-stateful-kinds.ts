export type StatefulSignal = 'clock' | 'edge' | 'pulse' | 'toggle' | 'counter' | 'debounce';

export function isStatefulSignal(signal: string | undefined): signal is StatefulSignal {
  return signal !== undefined && ['clock', 'edge', 'pulse', 'toggle', 'counter', 'debounce'].includes(signal);
}
