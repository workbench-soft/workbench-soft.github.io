import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, stopGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const INSPECTION_WINDOW = circuit({
  title: 'A qualified inspection window',
  description:
    'After three beats and the operator key, wait six ticks. Open a half-second inspection window, then close it automatically while permission remains high.',
  metadata: notes(
    10,
    'Master',
    10,
    ['counting', 'and', 'settling', 'parallel-delay', 'xor'],
    'An authorized, settled readiness signal splits into two paths whose disagreement defines a bounded inspection window.',
    [
      'First qualify the request. Only then should the two timing paths begin to disagree.',
      'Count and authorize before the short wait; compare that result with its delayed copy.',
      'Clock → Counter 3; counter and ON → AND → Timer 0.1 s. Split to XOR and an adjustable 30-tick timer; timer → XOR → wheel.',
    ],
  ),
  locked: [fixed('clock', 'clock', 80, 100), on('key', 80, 280), wheel('wheel', 850, 300)],
  stages: [
    stage('counter', 'counterThree', 240),
    stage('both', 'andGate', 400, 170),
    stage('settle', 'timerFast', 560, 170),
    { ...stage('close', 'adjustableTimer', 720, 100), delayTicks: 30 },
    stage('window', 'xorGate', 720, 300),
  ],
  connections: [
    ['clock', 'counter'],
    ['counter', 'both'],
    ['key', 'both'],
    ['both', 'settle'],
    ['settle', 'close'],
    ['settle', 'window'],
    ['close', 'window'],
    ['window', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('window', 'wheel', 127, 30), maxDuration: 30 }, low('window', 'wheel', 157)])],
});
