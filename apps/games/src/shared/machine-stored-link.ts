import type { Space } from './machine-space.ts';
import type { Link, Part } from './machine.ts';
import { restoreHistoryLink } from './machine-history-link.ts';

// Validate the saved role and direction while retaining its original rest length.
export function validStoredConnection(
  a: Part | undefined,
  b: Part | undefined,
  links: Link[],
  level: number,
  link: Link,
  parts: readonly Part[],
  space?: Space,
): boolean {
  if (!a || !b) return false;
  const admitted = restoreHistoryLink(link, a, b, links, level, parts, space);
  return (
    !!admitted &&
    admitted.type === link.type &&
    admitted.from === link.from &&
    admitted.to === link.to &&
    admitted.targetPort === link.targetPort
  );
}
