import { CLOCK_PAUSE } from './machine-curated-clock-pause.ts';
import { PULSE_MEMORY } from './machine-curated-pulse-memory.ts';
import { COUNT_SETTLE } from './machine-curated-count-settle.ts';
import { DELAYED_RELEASE } from './machine-curated-delayed-release.ts';
import { DIVIDED_PULSE } from './machine-curated-divided-pulse.ts';
import { SCHEDULED_PULSE } from './machine-curated-scheduled-pulse.ts';
import { FILTER_DELAY } from './machine-curated-filter-delay.ts';
import { MESSAGE_MEMORY } from './machine-curated-message-memory.ts';
import { READY_CLOCK } from './machine-curated-ready-clock.ts';
import { EXCLUSIVE_WINDOW } from './machine-curated-exclusive-window.ts';
import { QUIET_PERMISSION } from './machine-curated-quiet-permission.ts';
import { COMPLEMENTARY_SUPPLY } from './machine-curated-complementary-supply.ts';
import { DUAL_SHUTDOWN } from './machine-curated-dual-shutdown.ts';
import { RESET_PRIORITY } from './machine-curated-reset-priority.ts';
import { RESET_RELEASE } from './machine-curated-reset-release.ts';
import { CHANGE_DETECTOR } from './machine-curated-change-detector.ts';
import { BELT_WARMUP } from './machine-curated-belt-warmup.ts';
import { AUTHORIZED_COUNT } from './machine-curated-authorized-count.ts';
import { NIGHT_REVERSER } from './machine-curated-night-reverser.ts';
import { THIRD_BEAT_DRIVE } from './machine-curated-third-beat-drive.ts';
import { CLUTCH_INTERLOCK } from './machine-curated-clutch-interlock.ts';
import { HAMSTER_MESSAGE } from './machine-curated-hamster-message.ts';
import { FILTERED_DISPATCH } from './machine-curated-filtered-dispatch.ts';
import { SAFE_MAGNET } from './machine-curated-safe-magnet.ts';
import { QUALIFIED_DRIVE } from './machine-curated-qualified-drive.ts';
import { REGISTERED_APPOINTMENT } from './machine-curated-registered-appointment.ts';
import { INSPECTION_WINDOW } from './machine-curated-inspection-window.ts';
import { INTERLOCKED_SHIFTS } from './machine-curated-interlocked-shifts.ts';
import { SECURE_DISPATCH } from './machine-curated-secure-dispatch.ts';
import { FIFTH_BEAT_REDUCTION } from './machine-curated-fifth-beat-reduction.ts';

// Append-only order: each entry receives its stable public ID from AUTHORED.
export const CURATED_CIRCUIT_MISSIONS = [
  CLOCK_PAUSE,
  PULSE_MEMORY,
  COUNT_SETTLE,
  DELAYED_RELEASE,
  DIVIDED_PULSE,
  SCHEDULED_PULSE,
  FILTER_DELAY,
  MESSAGE_MEMORY,
  READY_CLOCK,
  EXCLUSIVE_WINDOW,
  QUIET_PERMISSION,
  COMPLEMENTARY_SUPPLY,
  DUAL_SHUTDOWN,
  RESET_PRIORITY,
  RESET_RELEASE,
  CHANGE_DETECTOR,
  BELT_WARMUP,
  AUTHORIZED_COUNT,
  NIGHT_REVERSER,
  THIRD_BEAT_DRIVE,
  CLUTCH_INTERLOCK,
  HAMSTER_MESSAGE,
  FILTERED_DISPATCH,
  SAFE_MAGNET,
  QUALIFIED_DRIVE,
  REGISTERED_APPOINTMENT,
  INSPECTION_WINDOW,
  INTERLOCKED_SHIFTS,
  SECURE_DISPATCH,
  FIFTH_BEAT_REDUCTION,
];
