// A faster physics scheduler leaves catch-up headroom at double speed.
// Publish once every two callbacks to preserve the 15 Hz network baseline.
export const RUN_CALLBACK_MS = 1000 / 30;
export const RUN_FRAME_CALLBACKS = 2;
