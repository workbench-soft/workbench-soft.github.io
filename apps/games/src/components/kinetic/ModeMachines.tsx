import { PARTS, type Blueprint } from '../../shared/machine.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { playerName } from '../../kinetic/mode-view-model.ts';
import type { HudProps } from './ModeAction.tsx';

const EDGE = 60;

// A plan of the machine: each part as its outline at its place and angle.
function MachinePlan({ design, label }: { design: Blueprint; label: string }) {
  const xs = design.parts.map((p) => p.x);
  const ys = design.parts.map((p) => p.y);
  const [left, top] = [Math.min(...xs) - EDGE, Math.min(...ys) - EDGE];
  const size = [Math.max(...xs) + EDGE - left, Math.max(...ys) + EDGE - top];
  const at = new Map(design.parts.map((p) => [p.id, p]));
  return (
    <svg class="mode-machine" role="img" aria-label={label} viewBox={[left, top, ...size].join(' ')}>
      {design.links.map((link) => {
        const [from, to] = [at.get(link.from), at.get(link.to)];
        return from && to && <line key={link.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;
      })}
      {design.parts.map((part) => {
        const { w, h, round, color } = PARTS[part.kind] as { w: number; h: number; round?: boolean; color: string };
        const turn = `translate(${part.x} ${part.y}) rotate(${(part.a * 180) / Math.PI})`;
        return (
          <g key={part.id} transform={turn} fill={color}>
            {round ? <circle r={w / 2} /> : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" />}
          </g>
        );
      })}
    </svg>
  );
}

/** Machines the server lets you see: shared during the round, all of them after it. */
export function ModeMachines({ view, text }: Pick<HudProps, 'view' | 'text'>) {
  return Object.entries(view.worlds ?? {}).map(([id, design]) => {
    const label = fill(text.machineOf, { name: playerName(view.state, id, text) });
    return (
      <figure key={id}>
        <figcaption>{label}</figcaption>
        <MachinePlan design={design} label={label} />
      </figure>
    );
  });
}
