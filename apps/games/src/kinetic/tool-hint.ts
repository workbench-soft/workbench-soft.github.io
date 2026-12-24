import { PARTS, type Kind } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import type { Tool } from './state.ts';
import { drawnPathCopy } from './drawn-path-copy.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';
import { toolHintCopy } from './tool-hint-copy.ts';

/** The notice shown when the person picks a tool or a part to place. */
export function toolHint(discarded: boolean, kind: Kind | null, tool: Tool): string {
  const t = toolHintCopy();
  const hint = kind
    ? (PARTS[kind] as PartSpec).drawn
      ? drawnPathCopy().start
      : fill(t.place, { name: partName(kind) })
    : tool === 'link'
      ? t.link
      : tool === 'pan'
        ? t.pan
        : t.select;
  return (discarded ? t.discarded : '') + hint;
}
