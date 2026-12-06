import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { CorrectionCopy } from './color-correction-copy';
import type { CorrectionEdit } from './color-correction-panel-types';
import { CorrectionLevels } from './CorrectionLevels';
import { CorrectionCurves } from './CorrectionCurves';
import { CorrectionColorMixer } from './CorrectionColorMixer';
import { CorrectionGrading } from './CorrectionGrading';

type Props = { settings: AdvancedCorrectionSettings; edit: CorrectionEdit; copy: CorrectionCopy };

export function CorrectionAdvancedControls(props: Props) {
  return (
    <>
      <CorrectionCurves {...props} />
      <CorrectionLevels {...props} />
      <CorrectionColorMixer {...props} />
      <CorrectionGrading {...props} />
    </>
  );
}
