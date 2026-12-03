import type { TransportAction, transportModel } from '../../kinetic/transport-model.ts';

type Props = {
  model: ReturnType<typeof transportModel>;
  onAction: (action: TransportAction) => void;
};

export function SimulationTransport({ model, onAction }: Props) {
  return (
    <>
      <output id="mode" class="transport-mode" title={model.blockedReason} aria-label={model.blockedReason}>
        {model.label}
      </output>
      <button
        id="reset"
        aria-label="Reset simulation"
        title="Reset simulation"
        disabled={!model.reset}
        onClick={() => onAction('reset')}
      >
        ↶
      </button>
      <button
        id="play"
        class="primary"
        disabled={!model.play}
        title={model.blockedReason}
        onClick={() => onAction('play')}
      >
        ▶ {model.playLabel}
      </button>
      <button id="pause" aria-label="Pause simulation" disabled={!model.pause} onClick={() => onAction('pause')}>
        Ⅱ
      </button>
    </>
  );
}
