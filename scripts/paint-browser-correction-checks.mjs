import { engine, step } from './paint-browser-engine-steps.mjs';
import { verifyPhotoStyles } from './paint-browser-correction-styles.mjs';
import { verifyCorrectionScopes, verifyCorrectionScopeFallback } from './paint-browser-correction-scopes.mjs';
import { verifyFullScopeTargets } from './paint-browser-full-scopes.mjs';
import { verifyFullScopeUI } from './paint-browser-full-scope-ui.mjs';
import { verifyRealFullScopeUI } from './paint-browser-full-scope-real-ui.mjs';
import { verifyCorrectionPicker } from './paint-browser-correction-picker.mjs';
import { verifyLazyCorrectionRenderer } from './paint-browser-correction-lazy.mjs';
import { verifyColorCorrection } from './paint-browser-color-correction.mjs';
import { verifyCorrectionPreview } from './paint-browser-correction-preview.mjs';
import { verifyTaggedProfileCorrection } from './paint-browser-correction-profile.mjs';
import { verifyTaggedProfileLayers } from './paint-browser-correction-profile-layers.mjs';
import { verifyTaggedProfileContainers } from './paint-browser-correction-containers.mjs';
import { verifySelectionColorCorrection } from './paint-browser-correction-selection.mjs';
import { verifyStackAppend } from './paint-browser-correction-stack-append.mjs';
import { verifyStackReorder, verifyStackRemoval } from './paint-browser-correction-stack-move.mjs';
import { verifyStackDuplicate, verifyStackUnsavedSwitch } from './paint-browser-correction-stack-duplicate.mjs';

import { verifyBakeRecovery } from './paint-browser-correction-bake-recovery.mjs';
import { verifyLayerCorrectionBake } from './paint-browser-correction-bake-layer.mjs';
import { verifyCompositionBake } from './paint-browser-correction-bake-composition.mjs';
import { verifyCompositionEditing } from './paint-browser-composition-edit.mjs';
import { verifyCompositionRecords } from './paint-browser-composition-records.mjs';
import { verifyCompositionProject } from './paint-browser-composition-project.mjs';

import { verifyV3Share } from './paint-browser-v3-share.mjs';
import { verifyV3Editor } from './paint-browser-v3-editor.mjs';

export async function verifyCorrectionChecks(browser, url, axe) {
  await step(verifyLazyCorrectionRenderer, browser, url, axe);
  await step(verifyColorCorrection, browser, url, axe);
  await step(verifyPhotoStyles, browser, url);
  await step(verifyCorrectionScopes, browser, url, axe);
  await step(verifyCorrectionScopeFallback, browser, url, axe);
  await step(verifyFullScopeTargets, browser);
  await step(verifyFullScopeUI, browser, url, axe);
  await step(verifyRealFullScopeUI, browser, url, axe);
  await step(verifyCorrectionPicker, browser, url, axe);
  await step(verifyCorrectionPreview, browser, url, axe);
  await step(verifyTaggedProfileCorrection, browser, url);
  await step(verifyTaggedProfileLayers, browser, url);
  // WebKit ignores the color profile of a WebP picture, see docs/paint-color-correction-local.md.
  await step(verifyTaggedProfileContainers, browser, url, { unmanagedWebp: engine === 'webkit' });
  await step(verifySelectionColorCorrection, browser, url, axe);
  await step(verifyStackAppend, browser, url, axe);
  await step(verifyStackReorder, browser, url, axe);
  await step(verifyStackRemoval, browser, url, axe);
  await step(verifyStackDuplicate, browser, url, axe);
  await step(verifyStackUnsavedSwitch, browser, url, axe);
  await step(verifyCompositionProject, browser, url, axe);
  await step(verifyCompositionEditing, browser, url, axe);
  await step(verifyCompositionRecords, browser, url, axe);
  await step(verifyLayerCorrectionBake, browser, url, axe);
  await step(verifyCompositionBake, browser, url, axe);
  await step(verifyBakeRecovery, browser, url, axe);
  await step(verifyV3Editor, browser, url, axe);
  await step(verifyV3Share, browser, url, axe);
}
