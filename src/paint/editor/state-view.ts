import type { createViewportMotion } from '../engine/viewport-motion.js';
import type { createTouchNavigation } from '../engine/touch-navigation.js';
import type { createViewChanges } from '../engine/view-scheduler.js';
import type { createViewScheduler } from '../engine/view-scheduler.js';
import type { planWheelNavigation } from '../engine/wheel-navigation.js';
import type { ViewportState } from '../ui/viewport-types.js';

// Initialized in dependency order by the editor entry point.
class ViewState {
  declare zoom: number;
  declare viewX: number;
  declare viewY: number;
  declare fitMode: boolean;
  declare reducedMotion: MediaQueryList;
  declare viewportMotion: ReturnType<typeof createViewportMotion>;
  declare navigation: ReturnType<typeof createTouchNavigation<PointerEvent>>;
  declare viewportWidth: number;
  declare viewportHeight: number;
  declare viewChanges: ReturnType<typeof createViewChanges>;
  declare viewScheduler: ReturnType<typeof createViewScheduler>;
  declare wheelMode: ViewportState['wheelMode'];
  declare wheelAxis: Parameters<typeof planWheelNavigation>[2]['axis'] | null;
  declare lastWheelAt: number;
}

export const view = new ViewState();
