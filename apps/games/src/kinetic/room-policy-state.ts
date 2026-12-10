import type { EditorState } from './state.ts';
import {
  POLICY_COMMAND,
  readPolicy,
  type PolicyArea,
  type PolicyPatch,
  type RoomPolicy,
} from '../shared/machine-room-policy.ts';
import { policyAllows } from '../shared/machine-mode-rules.ts';
import { roomPolicyDenialCopy } from './room-policy-denial-copy.ts';
import { roomPolicyCopy } from './room-policy-copy.ts';
import { updateFeedback } from './feedback-ui.ts';

const policies = new WeakMap<EditorState, RoomPolicy>();

export function roomPolicy(s: EditorState): RoomPolicy {
  return policies.get(s) ?? readPolicy(undefined);
}

/** Snapshots from older Workers carry no policy and read as free co-op for all editors. */
export function rememberPolicy(s: EditorState, value: unknown) {
  policies.set(s, readPolicy(value));
}

export function policyPermits(s: EditorState, area: PolicyArea) {
  return policyAllows(s.member?.role, roomPolicy(s), area);
}

/** The translated reason a control is disabled by the owner's rules, if it is. */
export function policyBlock(s: EditorState, area: PolicyArea): string | undefined {
  if (s.member?.role === 'viewer' || policyPermits(s, area)) return;
  return roomPolicyDenialCopy().deny[area];
}

export function sendPolicy(s: EditorState, patch: PolicyPatch) {
  if (s.member?.role !== 'owner') return false;
  const command = {
    t: POLICY_COMMAND,
    v: 1,
    commandId: crypto.randomUUID(),
    expectedPolicyRev: roomPolicy(s).rev,
    patch,
  };
  // Policy is owner configuration, not a design edit: it bypasses the edit outbox.
  if (!s.connected || s.socket?.readyState !== WebSocket.OPEN) {
    updateFeedback('notice', roomPolicyCopy().failed);
    return false;
  }
  s.socket.send(JSON.stringify(command));
  return true;
}

type Result = { t?: unknown; detail?: unknown; reason?: unknown };

/** Shows the translated reason for a server-side denial. Returns true when handled. */
export function noticeDenial(msg: Result) {
  const copy = roomPolicyDenialCopy();
  if (msg.t === 'policy-reject') updateFeedback('notice', roomPolicyCopy().failed);
  else if (msg.detail === 'round') updateFeedback('notice', copy.round);
  else if (msg.detail === 'forbidden') updateFeedback('notice', copy.denied);
  else return msg.t === 'policy-denied' || msg.t === 'policy-ack';
  return true;
}
