import type { Part } from './machine.ts';
import { hasSignalOutput } from './machine-ports.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';

// Legacy two-element tuples retain automatic port assignment. Named tuples
// are directional and must identify a real output and a named latch input.
export function validMissionConnection(value: unknown, parts: readonly Part[]): value is ReferenceWire {
  if (!Array.isArray(value) || (value.length !== 2 && value.length !== 3)) return false;
  const [from, to, port] = value;
  if (typeof from !== 'string' || typeof to !== 'string' || from === to) return false;
  const source = parts.find((part) => part.id === from);
  const target = parts.find((part) => part.id === to);
  if (!source || !target) return false;
  if (value.length === 2) return true;
  return (port === 'set' || port === 'reset') && hasSignalOutput(source.kind) && target.kind === 'setResetLatch';
}
