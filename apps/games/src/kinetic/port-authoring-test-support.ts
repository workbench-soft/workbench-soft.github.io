import type { Kind, Link, Part } from '../shared/machine.ts';
import type { PortContext, PortId } from './port-authoring-state.ts';
import { beginPortConnection, choosePort } from './port-authoring-state.ts';

export const portPart = (id: string, kind: Kind, x = 100, y = 100, a = 0): Part => ({ id, kind, x, y, a });

export function portState(parts: Part[], links: Link[] = [], from: PortId | '' = '', to: PortId | '' = '') {
  const state: PortContext = { design: { parts, links }, firstLink: '', selected: parts[0].id, level: -1 };
  choosePort(state, from);
  beginPortConnection(state, parts[0].id);
  state.selected = parts[1]?.id ?? parts[0].id;
  choosePort(state, to);
  return state;
}
