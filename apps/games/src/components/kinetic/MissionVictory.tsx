import type { VictoryModel } from '../../kinetic/victory-model.ts';

type Props = { model: VictoryModel | null; onNext: (level: number) => void; onReplay: () => void };

export function MissionVictory({ model, onNext, onReplay }: Props) {
  if (!model) return null;
  return (
    <section class="victory" id="victory" aria-label="Mission result">
      <output>
        <span class="victory-icon" aria-hidden="true">
          ✦
        </span>
        <span class="eyebrow">MISSION COMPLETE</span>
        <strong>Beautifully engineered.</strong>
        <span>{model.title}</span>
      </output>
      <p>One machine. One shared victory.</p>
      <button id="replay-design" disabled={!model.canReplay} onClick={onReplay}>
        Replay current design
      </button>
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
