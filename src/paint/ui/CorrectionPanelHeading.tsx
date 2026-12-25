import * as Dialog from '@radix-ui/react-dialog';
import type { CorrectionCopy } from './color-correction-copy';
import type { ColorCorrectionPanelSession } from './color-correction-panel-types';

type Props = { copy: CorrectionCopy; composition?: string; session: ColorCorrectionPanelSession };

/** Names the dialog and the layer, the selection or the composition it corrects. */
export function CorrectionPanelHeading({ copy, composition, session }: Props) {
  return (
    <>
      <Dialog.Title>{copy.title}</Dialog.Title>
      <Dialog.Description className="guide">{copy.description}</Dialog.Description>
      <p className="guide">
        {copy.target}: {composition ?? session.target}
        {session.targetKind === 'selection' ? ' · ' + copy.selectionTarget : ''}
      </p>
    </>
  );
}
