import type { VictoryModel } from '../../kinetic/victory-model.ts';

type Props = { model: VictoryModel | null; onNext: (level: number) => void };

export function MissionVictory({ model, onNext }: Props) {
  if (!model) return null;
  return (
    <section class="victory" id="victory" aria-label="Mission result">
      <div role="status">
        <span class="victory-icon" aria-hidden="true">
          ✦
        </span>
        <span class="eyebrow">MISSION COMPLETE</span>
        <strong>Beautifully engineered.</strong>
        <p>{model.title}</p>
        <p>One machine. One shared victory.</p>
      </div>
      {model.hasNext ? (
        <button id="next-level" class="primary" disabled={!model.canAdvance} onClick={() => onNext(model.next)}>
          Next mission →
        </button>
      ) : (
        <p>All missions in this series completed.</p>
      )}
    </section>
  );
}
