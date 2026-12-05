import { PARTS, type Link, type Part } from '../shared/machine.ts';
import type { PartPort } from '../shared/machine-ports.ts';
import type { PortId } from './port-authoring-state.ts';

export const PORT_NAMES: Record<PortId, string> = {
  'signal-in': 'Signal IN',
  'signal-out': 'Signal OUT',
  set: 'SET input',
  reset: 'RESET input',
  axle: 'Axle',
  rack: 'Rack teeth',
  'rope-anchor': 'Rope anchor',
  'rope-load': 'Rope load',
  hoistLeft: 'Left hoist port',
  hoistRight: 'Right hoist port',
  spring: 'Body spring point',
  'spring-anchor': 'Suspension anchor',
  'air-in': 'AIR IN',
  'air-out': 'AIR OUT',
  'weld-mount': 'Rigid mount',
  'weld-load': 'Rigid load point',
};

export const portKey = (partId: string, portId: PortId) => JSON.stringify([partId, portId]);
export const portPartName = (part: Part, index?: number) =>
  (index === undefined ? '' : index + 1 + '. ') + PARTS[part.kind].name;
export const portDistance = (distance: number) => String(Math.round(distance * 10) / 10);
export const portDirection = (link: Link) =>
  link.type && ['wire', 'hose', 'rope', 'hoistLeft', 'hoistRight'].includes(link.type) ? ' → ' : ' ↔ ';

export function portChoiceLabel(port: PartPort, used: number) {
  const capacity = 'capacity' in port ? ' · ' + used + '/' + port.capacity + ' used' : '';
  const channel = port.channel === 'wire' ? 'signal' : port.channel;
  return PORT_NAMES[port.id] + ' · ' + channel + capacity;
}
