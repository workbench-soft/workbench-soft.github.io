import { PARTS, type Blueprint, type Link } from '../shared/machine.ts';

export type LinkOption = { id: string; label: string };

function linkLabel(link: Link, selected: string, names: Map<string, string>) {
  const outgoing = link.from === selected;
  const other = names.get(outgoing ? link.to : link.from) ?? 'Missing part';
  if (link.type === 'hose') return (outgoing ? 'AIR OUT hose to ' : 'AIR IN hose from ') + other;
  if (link.type === 'wire')
    return (
      (outgoing ? 'Wire to ' : 'Wire from ') + other + (link.targetPort ? ' · ' + link.targetPort.toUpperCase() : '')
    );
  if (link.type === 'hoistLeft' || link.type === 'hoistRight')
    return (link.type === 'hoistLeft' ? 'Left hoist port to ' : 'Right hoist port to ') + other;
  if (link.type === 'weld') return 'Rigid joint to ' + other;
  if (link.type === 'rack') return 'Rack drive to ' + other;
  if (link.type === 'rope') return 'Rope (' + Math.round(link.length) + ' px) to ' + other;
  return (link.type === 'gear' ? 'Gear to ' : link.type === 'belt' ? 'Belt to ' : 'Spring to ') + other;
}

export function linkOptions(design: Blueprint, selected: string): LinkOption[] {
  const names = new Map(design.parts.map((p, i) => [p.id, i + 1 + '. ' + PARTS[p.kind].name]));
  return design.links
    .filter((link) => link.from === selected || link.to === selected)
    .map((link) => ({ id: link.id, label: linkLabel(link, selected, names) }));
}

export function validLinkSelection(options: LinkOption[], previous: string): string {
  return options.some((option) => option.id === previous) ? previous : '';
}
