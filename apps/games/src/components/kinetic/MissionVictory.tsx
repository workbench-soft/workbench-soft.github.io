import type { VictoryModel } from '../../kinetic/victory-model.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { resultCopy } from '../../kinetic/result-copy.ts';
import { MissionStarsLine } from './MissionStarsLine.tsx';
import { useMissionRecord } from './use-mission-record.ts';

type Props = {
  model: VictoryModel | null;
  onNext: (level: number) => void;
  onReplay: () => void;
  onMap: () => void;
  mapLabel?: string;
  onInvite?: () => void;
};

export function MissionVictory({ model, onNext, onReplay, onMap, mapLabel, onInvite }: Props) {
  const t = resultCopy();
  const curated = model?.par !== undefined;
  const { record, best } = useMissionRecord(model?.level ?? 0, !!model && curated);
  if (!model) return null;
  const result = record?.bestResult;
  return (
    <section class="victory" id="victory" aria-label={t.complete}>
      <output>
        <span class="victory-icon" aria-hidden="true">
          ✦
        </span>
        <span class="eyebrow">{t.complete}</span>
        <strong>{t.headline}</strong>
        <span>{model.title}</span>
      </output>
      <p>{t.shared}</p>
      {model.par !== undefined && <MissionStarsLine solved par={model.par} record={record} />}
      {result && (
        <p class="victory-metrics">
          {fill(t.parts, { parts: result.parts })} · {fill(t.time, { seconds: (result.elapsedMs / 1000).toFixed(1) })}
        </p>
      )}
      {best && <p class="victory-best">{t.best}</p>}
      <div class="victory-actions">
        <button id="replay-design" disabled={!model.canReplay} onClick={onReplay}>
          {t.replay}
        </button>
        {model.hasNext ? (
          <button id="next-level" class="primary" disabled={!model.canAdvance} onClick={() => onNext(model.next)}>
            {t.next} →
          </button>
        ) : (
          <p>{t.seriesDone}</p>
        )}
        {curated && (
          <button type="button" data-victory-map onClick={onMap}>
            {mapLabel ?? t.map}
          </button>
        )}
        {onInvite && (
          <button type="button" data-victory-invite onClick={onInvite}>
            {t.invite}
          </button>
        )}
      </div>
    </section>
  );
}
