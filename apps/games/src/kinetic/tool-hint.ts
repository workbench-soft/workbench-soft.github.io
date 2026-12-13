import type { Kind } from '../shared/machine.ts';
import type { Tool } from './state.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';
import { toolHintCopy } from './tool-hint-copy.ts';

/** The notice shown when the person picks a tool or a part to place. */
export function toolHint(discarded: boolean, kind: Kind | null, tool: Tool): string {
  const t = toolHintCopy();
  const hint = kind
    ? fill(t.place, { name: partName(kind) })
    : tool === 'link'
      ? t.link
      : tool === 'pan'
        ? t.pan
        : t.select;
  return (discarded ? t.discarded : '') + hint;
}
