import type { InspectionFrame } from '../../shared/machine-inspection-protocol.ts';
import type { InspectionNode } from '../../kinetic/inspection-chain.ts';
import { InspectionReadout } from './InspectionReadout.tsx';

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
  return (
    <details class="inspection-panel" id="inspection-details">
      <summary>Live inspection</summary>
      <label class="inspection-option">
        <input
          id="inspection-enabled"
          type="checkbox"
          checked={model.enabled}
          onChange={(e) => onEnabled(e.currentTarget.checked)}
        />
        Inspect selected part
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
            Velocity and contact overlay
          </label>
          <p>Green arrows show motion direction; gold lines show active contacts. Exact values appear below.</p>
          {model.frame && <h4>{model.partName}</h4>}
          <InspectionReadout frame={model.frame} chain={model.chain} names={model.contactNames} />
        </>
      )}
    </details>
  );
}
