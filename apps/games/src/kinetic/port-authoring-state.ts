import { partPorts, type PartPort } from '../shared/machine-ports.ts';
import type { Blueprint } from '../shared/machine.ts';

export type PortId = PartPort['id'];
export type PortContext = { design: Blueprint; selected: string; firstLink: string; level: number };
type Choice = { partId: string; portId: PortId | '' };
const choices = new WeakMap<PortContext, Choice>();
const sources = new WeakMap<PortContext, Choice>();

function validChoice(s: PortContext, choice: Choice | undefined, partId: string): PortId | '' {
  if (!choice || choice.partId !== partId) return '';
  const part = s.design.parts.find((item) => item.id === partId);
  return part && partPorts(part.kind).some((port) => port.id === choice.portId) ? choice.portId : '';
}

export const selectedPort = (s: PortContext, partId = s.selected) => validChoice(s, choices.get(s), partId);
export const sourcePort = (s: PortContext) => validChoice(s, sources.get(s), s.firstLink);
export const portChoiceIdentity = (s: PortContext) => JSON.stringify(choices.get(s) ?? null);

export function choosePort(s: PortContext, portId: string) {
  const part = s.design.parts.find((item) => item.id === s.selected);
  if (!part || (portId && !partPorts(part.kind).some((port) => port.id === portId))) return false;
  choices.set(s, { partId: part.id, portId: portId as PortId | '' });
  if (s.firstLink === part.id) sources.set(s, { partId: part.id, portId: portId as PortId | '' });
  return true;
}

export function beginPortConnection(s: PortContext, partId: string) {
  sources.set(s, { partId, portId: selectedPort(s, partId) });
  s.firstLink = partId;
}

export function clearPortConnection(s: PortContext) {
  sources.delete(s);
  s.firstLink = '';
}
