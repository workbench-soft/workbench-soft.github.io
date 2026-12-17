import type { Kind, Part } from '../../shared/machine.ts';
import { shapedSpec } from '../../shared/machine-part-shape.ts';
import { genreGoalCopy } from '../../kinetic/genre-goal-copy.ts';
import { usePartExample } from '../../kinetic/use-part-example.ts';
import { CompoundPartIcon } from './CompoundPartIcon.tsx';

function shape(part: Part) {
  const spec = shapedSpec(part);
  const transform = 'translate(' + part.x + ' ' + part.y + ') rotate(' + (part.a * 180) / Math.PI + ')';
  return (
    <g key={part.id} transform={transform}>
      {spec.fixtures ? (
        <CompoundPartIcon boxes={spec.fixtures} color={spec.color} toy={spec.toy} />
      ) : spec.round ? (
        <>
          <ellipse rx={spec.w / 2} ry={spec.h / 2} fill={spec.color} />
          <ellipse cx={-spec.w / 7} cy={-spec.h / 6} rx={spec.w / 7} ry={spec.h / 10} fill="white" opacity="0.25" />
        </>
      ) : (
        <rect x={-spec.w / 2} y={-spec.h / 2} width={spec.w} height={spec.h} rx="2" fill={spec.color} />
      )}
    </g>
  );
}

/** A fixed-step looping scene; reduced motion shows the last frame. */
export function PartExample({ kind }: { kind: Kind }) {
  const t = genreGoalCopy();
  const example = usePartExample(kind);
  return (
    <figure class="part-example">
      <figcaption>{t.example}</figcaption>
      <svg ref={example.element} role="img" aria-label={t.example} viewBox={example.viewBox}>
        {example.frame.map(shape)}
      </svg>
      {!example.reduced && (
        <div class="part-example-actions">
          <button
            type="button"
            aria-label={example.paused ? t.resume : t.pause}
            title={example.paused ? t.resume : t.pause}
            onClick={example.toggle}
          >
            <span aria-hidden="true">{example.paused ? '▶' : 'Ⅱ'}</span>
          </button>
          <button type="button" aria-label={t.replay} title={t.replay} onClick={example.replay}>
            <span aria-hidden="true">↻</span>
          </button>
        </div>
      )}
    </figure>
  );
}
