import type { Link, Part } from '../shared/machine.ts';
import type { PartPort } from '../shared/machine-ports.ts';
import type { PortId } from './port-authoring-state.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';
import { portLabelsCopy } from './port-labels-copy.ts';

export const portName = (id: PortId) => portLabelsCopy().ports[id];

export const portKey = (partId: string, portId: PortId) => JSON.stringify([partId, portId]);
export const portPartName = (part: Part, index?: number) =>
  (index === undefined ? '' : index + 1 + '. ') + partName(part.kind);
export const portDistance = (distance: number) => String(Math.round(distance * 10) / 10);
export const portDirection = (link: Link) =>
  link.type && ['wire', 'hose', 'rope', 'hoistLeft', 'hoistRight'].includes(link.type) ? ' → ' : ' ↔ ';

export function portChoiceLabel(port: PartPort, used: number) {
  const copy = portLabelsCopy();
  const capacity = 'capacity' in port ? ' · ' + fill(copy.used, { used, capacity: port.capacity }) : '';
  return copy.ports[port.id] + ' · ' + copy.channels[port.channel] + capacity;
}
