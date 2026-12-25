import type { PortAuthoringModel } from '../../kinetic/port-authoring-model.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';

export type PortHandlers = { onPort: (id: string) => void; onTarget: (id: string) => void; onSnap: () => void };
type Props = PortHandlers & { model: PortAuthoringModel };

export function PortControls({ model, onPort, onTarget, onSnap }: Props) {
  const t = partsPanelCopy();
  return (
    <div class="port-authoring" hidden={!model.hasPart} lang={t.lang}>
      <label class="port-field" htmlFor="connection-port">
        {t.port}
        <select
          id="connection-port"
          value={model.selected}
          disabled={!model.enabled}
          aria-describedby="connection-preview connection-reason"
          onChange={(event) => onPort(event.currentTarget.value)}
        >
          <option value="">{t.automatic}</option>
          {model.ports.map((port) => (
            <option key={port.id} value={port.id}>
              {port.label}
            </option>
          ))}
        </select>
      </label>
      <div hidden={!model.started}>
        <p id="connection-source">{fill(t.firstPort, { source: model.source })}</p>
        <label class="port-field" htmlFor="connection-target">
          {t.destination}
          <select
            id="connection-target"
            value={model.destination}
            disabled={!model.enabled || !model.targets.length}
            aria-describedby="connection-destinations connection-reason"
            onChange={(event) => onTarget(event.currentTarget.value)}
          >
            <option value="">{t.chooseEndpoint}</option>
            {model.targets.map((target) => (
              <option key={target.id} value={target.id}>
                {target.label}
              </option>
            ))}
          </select>
        </label>
        <output id="connection-destinations" aria-live="polite">
          {countText(t.lang, model.targets.length, t.endpoints)}
        </output>
      </div>
      <output id="connection-preview" aria-live="polite">
        {model.preview}
      </output>
      <output id="connection-reason" aria-live="off" hidden={!model.reason}>
        {model.reason}
      </output>
      <div hidden={!model.snapRelevant}>
        <button
          id="snap-connection"
          aria-disabled={!model.canSnap || undefined}
          onClick={onSnap}
          aria-describedby="connection-snap-help connection-reason"
        >
          {t.snap}
        </button>
        <p id="connection-snap-help">{t.snapHelp}</p>
      </div>
    </div>
  );
}
