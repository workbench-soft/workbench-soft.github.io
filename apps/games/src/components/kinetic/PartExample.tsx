import { useEffect, useState } from 'preact/hooks';
import { bodies, type Kind, type Part } from '../../shared/machine.ts';
import { step } from '../../shared/machine-physics.ts';
import { shapedSpec } from '../../shared/machine-part-shape.ts';
import { exampleScene } from '../../kinetic/part-works-with.ts';
import { genreGoalCopy } from '../../kinetic/genre-goal-copy.ts';

const TICKS = 150;

function shape(part: Part) {
  const spec = shapedSpec(part);
  const transform = 'translate(' + part.x + ' ' + part.y + ') rotate(' + (part.a * 180) / Math.PI + ')';
  return spec.round ? (
    <ellipse key={part.id} transform={transform} rx={spec.w / 2} ry={spec.h / 2} fill={spec.color} />
  ) : (
    <rect
      key={part.id}
      transform={transform}
      x={-spec.w / 2}
      y={-spec.h / 2}
      width={spec.w}
      height={spec.h}
      rx="2"
      fill={spec.color}
    />
  );
}

/** A short live run of the part in a small scene; reduced motion shows the last frame. */
export function PartExample({ kind }: { kind: Kind }) {
  const [frame, setFrame] = useState<Part[]>(() => exampleScene(kind));
  const [run, setRun] = useState(0);
  useEffect(() => {
    const live = bodies({ parts: exampleScene(kind), links: [] });
    const clock = { tick: 0 };
    let handle = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const advance = () => {
      step(live, []);
      clock.tick++;
    };
    if (still) {
      for (let i = 0; i < TICKS; i++) advance();
      setFrame(live.map((part) => ({ ...part })));
      return;
    }
    const play = () => {
      advance();
      setFrame(live.map((part) => ({ ...part })));
      if (clock.tick < TICKS) handle = requestAnimationFrame(play);
    };
    handle = requestAnimationFrame(play);
    return () => cancelAnimationFrame(handle);
  }, [kind, run]);
  const t = genreGoalCopy();
  return (
    <figure class="part-example">
      <svg role="img" aria-label={t.example} width="160" height="96" viewBox="-200 -160 400 240">
        {frame.map(shape)}
      </svg>
      <button type="button" onClick={() => setRun(run + 1)}>
        {t.replay}
      </button>
    </figure>
  );
}
