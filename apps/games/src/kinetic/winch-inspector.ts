import { PARTS, type Link, type Part } from '../shared/machine.ts';
import { effectiveWinch, winchMaximum } from '../shared/machine-winch-settings.ts';

export function winchMovement(part: Part, links: readonly Link[]) {
  const original = PARTS[part.kind].winch;
  if (!original) return;
  const spec = effectiveWinch(part, original);
  const summary = `Winch (${spec.speed} px/s, ${spec.force} N maximum)`;
  if (!spec.payout) return summary;
  const rope = links.find((link) => link.type === 'rope' && (link.from === part.id || link.to === part.id));
  const range = rope
    ? `${Math.min(rope.length, spec.minimum)}–${winchMaximum(rope.length, spec)} px cable target`
    : `up to ${spec.payout} px payout beyond connected length, 480 px hard maximum`;
  return `${summary} · ${range} · high reels in, low pays out, disconnected holds`;
}
