import type { InspectionFrame } from '../../shared/machine-inspection-protocol.ts';
import type { InspectionNode } from '../../kinetic/inspection-chain.ts';
import { InspectionReadout } from './InspectionReadout.tsx';
import { inspectionPanelCopy } from './inspection-panel-copy.ts';

export type InspectionPanelModel = {
  enabled: boolean;
  overlay: boolean;
  message: string;
  frame?: InspectionFrame;
  chain: InspectionNode[];
  partName: string;
  contactNames: Record<string, string>;
};
export function InspectionPanel({
  model,
  onEnabled,
  onOverlay,
}: {
  model: InspectionPanelModel;
  onEnabled: (value: boolean) => void;
  onOverlay: (value: boolean) => void;
}) {
  const t = inspectionPanelCopy();
  return (
    <details class="inspection-panel" id="inspection-details">
      <summary>{t.summary}</summary>
      <label class="inspection-option">
        <input
          id="inspection-enabled"
          type="checkbox"
          checked={model.enabled}
          onChange={(e) => onEnabled(e.currentTarget.checked)}
        />
        {t.inspect}
      </label>
      <output id="inspection-status">{model.message}</output>
      {model.enabled && (
        <>
          <label class="inspection-option">
            <input
              id="inspection-overlay"
              type="checkbox"
              checked={model.overlay}
              onChange={(e) => onOverlay(e.currentTarget.checked)}
            />
            {t.overlay}
          </label>
          <p>{t.overlayHelp}</p>
          {model.frame && <h4>{model.partName}</h4>}
          <InspectionReadout frame={model.frame} chain={model.chain} names={model.contactNames} />
        </>
      )}
    </details>
  );
}
