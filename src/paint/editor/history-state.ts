import { input } from './state-input.js';
import { model } from './state-model.js';
import { view } from './state-view.js';
import { createHistory } from '../engine/history.js';
import { createTouchNavigation } from '../engine/touch-navigation.js';
import type { DocumentSnapshot } from './types.js';

export function initializeHistoryState() {
  model.history = createHistory<DocumentSnapshot>();
  model.resizeHistory = model.history.resized;
  view.navigation = createTouchNavigation<PointerEvent>(input.touches);
}
