// Generated from src/paint/engine/transform-immediate.ts. Do not edit directly.
export function runImmediateTransform(gesture, end, ports) {
  ports.set(gesture);
  let cancelled = false;
  try {
    ports.move(gesture, end, false, true);
  } catch (error) {
    cancelled = true;
    ports.say('Could not transform layer: ' + (error instanceof Error ? error.message : String(error)));
  } finally {
    ports.set(null);
    try {
      ports.finish(gesture, cancelled);
    } finally {
      ports.syncTool();
    }
  }
}
