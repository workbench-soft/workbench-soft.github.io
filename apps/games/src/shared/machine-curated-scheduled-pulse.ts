import { circuit } from './machine-curated-circuit-builder.ts';
import { stage, wheel, high, low, stopGoal, on, notes } from './machine-curated-circuit-tools.ts';

export const SCHEDULED_PULSE = circuit({
  title: 'One short appointment',
  description: 'Wait 0.3 seconds after startup, give the wheel exactly 0.1 seconds of power, then leave it stopped.',
  metadata: notes(
    7,
    'Engineer',
    5,
    ['adjustable-delay', 'one-shot', 'automatic-stop'],
    'An adjustable delay schedules a one-shot pulse while the original supply remains permanently high.',
    [
      'A continuous supply needs both a delayed start and a device that can finish a pulse on its own.',
      'Set the waiting time before the pulse generator. The last device determines the short running time.',
      'Set the adjustable timer to 18 ticks. Wire ON switch → timer → Pulse 0.1 s → wheel. It stops at tick 25.',
    ],
  ),
  locked: [on(), wheel()],
  stages: [{ ...stage('delay', 'adjustableTimer', 300), delayTicks: 18 }, stage('pulse', 'pulseGenerator', 500)],
  connections: [
    ['on', 'delay'],
    ['delay', 'pulse'],
    ['pulse', 'wheel'],
  ],
  goals: [stopGoal('wheel', [{ ...high('pulse', 'wheel', 19, 6), maxDuration: 6 }, low('pulse', 'wheel', 25)])],
});
