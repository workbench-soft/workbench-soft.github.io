import { CompoundPartIcon } from './CompoundPartIcon.tsx';
import { PARTS } from '../../shared/machine.ts';
import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import { sceneBounds } from '../../kinetic/viewport-fit.ts';
import { blueprintBackupsCopy } from './blueprint-backups-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { backup: BlueprintBackup };
export function BlueprintPreview({ backup }: Props) {
  const { parts, links } = backup.design;
  const bounds = sceneBounds(parts);
  const width = bounds.right - bounds.left + 32;
  const height = bounds.bottom - bounds.top + 32;
  const byId = new Map(parts.map((part) => [part.id, part]));
  return (
    <svg
      role="img"
      aria-label={fill(blueprintBackupsCopy().preview, { name: backup.name })}
      width="160"
      height="96"
      viewBox={[bounds.left - 16, bounds.top - 16, width, height].join(' ')}
      style={{ display: 'block', maxWidth: '100%', border: '1px solid currentColor', borderRadius: '8px' }}
    >
      {links.map((link) => {
        const from = byId.get(link.from);
        const to = byId.get(link.to);
        return from && to ? (
          <line
            key={link.id}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="currentColor"
            stroke-width="2"
            vectorEffect="non-scaling-stroke"
          />
        ) : null;
      })}
      {parts.map((part) => {
        const spec = PARTS[part.kind];
        return (
          <g
            key={part.id}
            transform={'translate(' + part.x + ' ' + part.y + ') rotate(' + (part.a * 180) / Math.PI + ')'}
          >
            {spec.fixtures ? (
              <CompoundPartIcon boxes={spec.fixtures} color={spec.color} toy={spec.toy} />
            ) : spec.round ? (
              <ellipse rx={spec.w / 2} ry={spec.h / 2} fill={spec.color} />
            ) : (
              <rect x={-spec.w / 2} y={-spec.h / 2} width={spec.w} height={spec.h} rx="2" fill={spec.color} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
