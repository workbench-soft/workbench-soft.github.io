import { clearState, markState } from '../machine-part-state.ts';
import { setRemoteSignal } from '../machine-signal-graph.ts';
import { PARTS, type Body } from '../machine.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';

const opticalReceivers = (items: Body[]) => items.filter(({ kind }) => PARTS[kind].light?.mode === 'sensor');

function markReceiver(items: Body[], id: string, on: boolean) {
  if (on) markState(items, id, 'on');
  else clearState(items, id, 'on');
}

export function spatialLightReceivers(items: Body[]) {
  const receivers = opticalReceivers(items);
  if (receivers.length) spatialSensorState(items);
  return (hits: ReadonlyMap<string, unknown>) => {
    for (const { id } of receivers) {
      const on = hits.has(id);
      setRemoteSignal(items, id, on);
      markReceiver(items, id, on);
    }
  };
}

export function restoreLightReceiverIndicators(items: Body[]) {
  const receivers = opticalReceivers(items);
  if (!receivers.length) return;
  const { active } = spatialSensorState(items);
  for (const { id } of receivers) markReceiver(items, id, active.has(id));
}
