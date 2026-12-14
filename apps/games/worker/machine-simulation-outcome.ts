import type { Body } from '../src/shared/machine.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { deliveryChecks } from '../src/shared/machine-delivery-checks.ts';

export function simulationOutcome(live: Body[], won: boolean) {
  return {
    won,
    progress: completedGoals(live),
    signals: activeSignals(live),
    deliveryChecks: deliveryChecks(live),
  };
}
