import { circuit } from './machine-curated-circuit-builder.ts';
import { fixed, stage, wheel, high, low, spinGoal, notes } from './machine-curated-circuit-tools.ts';

export const PULSE_MEMORY = circuit({
  title: 'Remember a passing visitor',
  description:
    'Let the ball pass through the momentary sensor, then keep the wheel running for at least one second after its short visit.',
  metadata: notes(
    7,
    'Engineer',
    5,
    ['momentary-sensor', 'memory', 'persistence'],
    'A passing physical trigger must be remembered after the contact sensor returns low.',
    [
      'A momentary contact cannot hold a motor on by itself. Store its rising edge.',
      'The toggle latch belongs between the sensor and the wheel; the ball must leave the sensor.',
      'Connect the momentary sensor to a toggle latch and the latch to the wheel. The fixed ball supplies one pulse.',
    ],
  ),
  locked: [fixed('ball', 'ball', 100, 70), fixed('sensor', 'contactSensor', 100, 220), wheel()],
  stages: [stage('memory', 'toggleLatch')],
  connections: [
    ['sensor', 'memory'],
    ['memory', 'wheel'],
  ],
  goals: [
    spinGoal('wheel', [high('memory', 'wheel', undefined, 60)]),
    spinGoal('wheel', [high('sensor', 'memory'), low('sensor', 'memory', undefined, 60)]),
  ],
});
