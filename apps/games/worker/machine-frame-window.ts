// Connection-local cumulative credits survive Durable Object hibernation in attachments.
export const MAX_UNACKED_FRAMES = 30;
export type FrameWindow = { sent: number; acknowledged: number };

export function reserveFrame(window: FrameWindow): boolean {
  if (window.sent - window.acknowledged >= MAX_UNACKED_FRAMES || window.sent >= Number.MAX_SAFE_INTEGER)
    return false;
  window.sent++;
  return true;
}

export function acknowledgeFrame(window: FrameWindow, count: unknown): boolean {
  if (
    typeof count !== 'number' ||
    !Number.isSafeInteger(count) ||
    count <= window.acknowledged ||
    count > window.sent
  )
    return false;
  window.acknowledged = count;
  return true;
}
