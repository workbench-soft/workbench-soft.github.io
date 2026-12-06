import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { advancedValue } from './advanced-values.js';
import { fit } from './viewport-navigation.js';
import { scheduleView } from './viewport-render.js';
import { say } from './tool-settings.js';

export function changeRulers() {
  if (view.fitMode) fit();
  else scheduleView();
}

export function addManualGuide() {
  if (surfaces.manualGuides.add(advancedValue('guideAxis'), Number(advancedValue('guidePosition'))))
    say('Guide added.');
  else say('Choose a guide position inside the canvas.');
}

export function clearManualGuides() {
  surfaces.manualGuides.clear();
  say('Guides cleared.');
}
