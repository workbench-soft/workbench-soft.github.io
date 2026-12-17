import { useRef, useState } from 'preact/hooks';
import type { Blueprint } from '../../shared/machine.ts';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';
import { lazyContent } from './lazy-content.tsx';

const DraftPanel = lazyContent(async () => (await import('./CustomMissionDraftPanel.tsx')).CustomMissionDraftPanel);

type Props = { enabled: boolean; snapshot: () => Blueprint };

export function WorkshopMissionAuthoring({ enabled, snapshot }: Props) {
  const t = customAuthoringCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [design, setDesign] = useState<Blueprint>();
  return (
    <>
      <button
        type="button"
        disabled={!enabled}
        aria-haspopup="dialog"
        onClick={() => {
          setDesign(snapshot());
          dialog.current?.showModal();
        }}
      >
        {t.create}
      </button>
      <dialog ref={dialog} class="campaign-dialog" aria-label={t.heading} onClose={() => setDesign(undefined)}>
        {design && <DraftPanel.Content design={design} onClose={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}
