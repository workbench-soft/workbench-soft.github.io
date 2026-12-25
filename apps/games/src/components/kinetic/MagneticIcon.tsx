import type { Kind } from '../../shared/machine.ts';
import { fieldProfile } from '../../shared/machine-field-force.ts';

export function MagneticIcon({ kind }: { kind: Kind }) {
  return (
    <>
      <path d="M42 23v15h16V23" fill="none" stroke="#182b40" stroke-width="5" />
      {fieldProfile(kind)?.polarity === 'repel' ? (
        <path d="M47 31h-9l4-4m-4 4 4 4M53 31h9l-4-4m4 4-4 4" fill="none" stroke="#182b40" stroke-width="2" />
      ) : null}
    </>
  );
}
