import type { ConnectionRenderContext } from './render-context.ts';
import { paintWeldConnection } from './weld-overlay.ts';
import { paintRackConnection } from './rack-overlay.ts';
import { paintTransmission } from './transmission-overlay.ts';
import { isTransmission } from '../shared/machine-transmission-rules.ts';
import { paintHoistLink } from './hoist-overlay.ts';
import { hoistSag } from './hoist-sag.ts';
import { isHoistType } from '../shared/machine-hoist-rules.ts';
import { paintSpring } from './spring-overlay.ts';
import { paintRope } from './rope-overlay.ts';
import { paintWireEndpoint, wireAppearance } from './wire-highlight.ts';
import { PARTS } from '../shared/machine.ts';
import { paintHose } from './hose-overlay.ts';
import { pneumaticNetwork } from '../shared/machine-pneumatic-network.ts';

export function paintConnections(s: ConnectionRenderContext) {
  const g = s.g;
  g.save();
  g.lineWidth = 1.7 / s.scale;
  const pressures = s.design.links.some((link) => link.type === 'hose')
    ? pneumaticNetwork(s.design.parts, s.design.links)(s.signals)
    : new Map<string, number>();
  for (const l of s.design.links) {
    const a = s.current.get(l.from);
    const b = s.current.get(l.to);
    if (!a || !b) continue;
    if (l.type === 'hose') {
      paintHose(g, a, b, s.scale, pressures.get(a.id) ?? 0, s.selected === a.id || s.selected === b.id);
      continue;
    }
    if (l.type === 'weld') {
      paintWeldConnection(g, a, b, s.scale);
      continue;
    }
    if (l.type === 'rack') {
      paintRackConnection(g, a, b, s.design.parts, s.scale);
      continue;
    }
    if (isTransmission(l)) {
      const disengaged = [a, b].some((p) => PARTS[p.kind].clutch && !s.signals.has(p.id));
      paintTransmission(g, a, b, l, s.scale, disengaged);
      continue;
    }
    if (isHoistType(l.type)) {
      paintHoistLink(g, a, b, l, s.scale, hoistSag(a, s.design.links, s.current));
      continue;
    }
    if (l.type === 'rope') {
      paintRope(g, a, b, l.length, s.scale, s.phase);
      continue;
    }
    if (!l.type && (PARTS[a.kind].spring || PARTS[b.kind].spring)) {
      paintSpring(g, a, b, s.scale);
      continue;
    }
    const wire = l.type === 'wire';
    const appearance = wireAppearance(l, s.selected, s.signals);
    g.strokeStyle = appearance.color;
    g.lineWidth = appearance.width / s.scale;
    g.setLineDash(wire ? [6 / s.scale, 3 / s.scale] : []);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    if (wire) {
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      g.save();
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
      g.rotate(angle);
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(-5, -5);
      g.lineTo(5, 0);
      g.lineTo(-5, 5);
      g.stroke();
      g.restore();
      if (appearance.selected) {
        paintWireEndpoint(g, a, 'OUT', s.scale, appearance.color);
        paintWireEndpoint(g, b, l.targetPort?.toUpperCase() ?? 'IN', s.scale, appearance.color);
      }
    }
  }
  g.setLineDash([]);
  for (const p of s.current.values()) {
    if (!PARTS[p.kind].signal) continue;
    g.fillStyle = s.signals.has(p.id) ? '#edffa0' : '#52758b';
    g.beginPath();
    g.arc(p.x, p.y - PARTS[p.kind].h / 2 - 6, 4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
