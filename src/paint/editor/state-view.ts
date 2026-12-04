import type { createViewportMotion } from '../engine/viewport-motion.js';
import type { createTouchNavigation } from '../engine/touch-navigation.js';
import type { createViewChanges } from '../engine/view-scheduler.js';
import type { createViewScheduler } from '../engine/view-scheduler.js';
import type { planWheelNavigation } from '../engine/wheel-navigation.js';
import type { ViewportState } from '../ui/viewport-types.js';

// Initialized in dependency order by the editor entry point.
class ViewState {
  zoom!: number;
  viewX!: number;
  viewY!: number;
  fitMode!: boolean;
  reducedMotion!: MediaQueryList;
  viewportMotion!: ReturnType<typeof createViewportMotion>;
  navigation!: ReturnType<typeof createTouchNavigation<PointerEvent>>;
  viewportWidth!: number;
  viewportHeight!: number;
  viewChanges!: ReturnType<typeof createViewChanges>;
  viewScheduler!: ReturnType<typeof createViewScheduler>;
  wheelMode!: ViewportState['wheelMode'];
  wheelAxis!: Parameters<typeof planWheelNavigation>[2]['axis'] | null;
  lastWheelAt!: number;
}

export const view = new ViewState();
