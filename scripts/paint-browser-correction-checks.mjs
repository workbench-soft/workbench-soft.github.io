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
  await verifyLazyCorrectionRenderer(browser, url, axe);
  await verifyColorCorrection(browser, url, axe);
  await verifyPhotoStyles(browser, url);
  await verifyCorrectionScopes(browser, url, axe);
  await verifyCorrectionScopeFallback(browser, url, axe);
  await verifyFullScopeTargets(browser);
  await verifyFullScopeUI(browser, url, axe);
  await verifyRealFullScopeUI(browser, url, axe);
  await verifyCorrectionPicker(browser, url, axe);
  await verifyCorrectionPreview(browser, url, axe);
  await verifyTaggedProfileCorrection(browser, url);
  await verifyTaggedProfileLayers(browser, url);
  await verifyTaggedProfileContainers(browser, url);
  await verifySelectionColorCorrection(browser, url, axe);
  await verifyStackAppend(browser, url, axe);
  await verifyStackReorder(browser, url, axe);
  await verifyStackRemoval(browser, url, axe);
  await verifyStackDuplicate(browser, url, axe);
  await verifyStackUnsavedSwitch(browser, url, axe);
  await verifyCompositionProject(browser, url, axe);
  await verifyCompositionEditing(browser, url, axe);
  await verifyCompositionRecords(browser, url, axe);
  await verifyLayerCorrectionBake(browser, url, axe);
  await verifyCompositionBake(browser, url, axe);
  await verifyBakeRecovery(browser, url, axe);
  await verifyV3Editor(browser, url, axe);
  await verifyV3Share(browser, url, axe);
}
