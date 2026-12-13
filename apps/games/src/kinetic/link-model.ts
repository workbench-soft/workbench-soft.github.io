import type { Blueprint, Link } from '../shared/machine.ts';
import { fill } from './i18n/define.ts';
import { linkLabelCopy } from './link-label-copy.ts';
import { partName } from './part-name.ts';

export type LinkOption = { id: string; label: string };

function linkLabel(link: Link, selected: string, names: Map<string, string>) {
  const t = linkLabelCopy();
  const outgoing = link.from === selected;
  const name = names.get(outgoing ? link.to : link.from) ?? t.missing;
  if (link.type === 'hose') return fill(outgoing ? t.hoseOut : t.hoseIn, { name });
  if (link.type === 'wire')
    return (
      fill(outgoing ? t.wireTo : t.wireFrom, { name }) + (link.targetPort ? ' · ' + link.targetPort.toUpperCase() : '')
    );
  if (link.type === 'hoistLeft' || link.type === 'hoistRight')
    return fill(link.type === 'hoistLeft' ? t.hoistLeft : t.hoistRight, { name });
  if (link.type === 'weld') return fill(t.weld, { name });
  if (link.type === 'rack') return fill(t.rack, { name });
  if (link.type === 'rope') return fill(t.rope, { name, length: Math.round(link.length) });
  return fill(link.type === 'gear' ? t.gear : link.type === 'belt' ? t.belt : t.spring, { name });
}

export function linkOptions(design: Blueprint, selected: string): LinkOption[] {
  const names = new Map(design.parts.map((p, i) => [p.id, i + 1 + '. ' + partName(p.kind)]));
  return design.links
    .filter((link) => link.from === selected || link.to === selected)
    .map((link) => ({ id: link.id, label: linkLabel(link, selected, names) }));
}

export function validLinkSelection(options: LinkOption[], previous: string): string {
  return options.some((option) => option.id === previous) ? previous : '';
}
