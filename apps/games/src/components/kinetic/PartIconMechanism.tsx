import { PARTS, type Kind } from '../../shared/machine.ts';

// Timer and transmission marks, split from PartIcon to keep both files short.
export function PartIconMechanism({ kind }: { kind: Kind }) {
  const p = PARTS[kind];
  return (
    <>
      {p.signal === 'timer' ? (
        <>
          <circle cx="50" cy="32" r="10" stroke="#182b40" strokeWidth="2" fill="none" />
          <path d="M50 25v7l5 3" stroke="#182b40" strokeWidth="2" fill="none" />
        </>
      ) : null}
      {p.transmission ? (
        <>
          <circle cx="50" cy="32" r="5" fill="#182b40" />
          {p.clutch ? <path d="M42 32h16M50 24v16" stroke="#f8f2cd" strokeWidth="2" /> : null}
          <circle
            cx="50"
            cy="32"
            r={Math.min(19, p.w / 4 - 3)}
            stroke="#182b40"
            strokeWidth="2"
            fill="none"
            strokeDasharray={p.transmission === 'gear' ? '3 2' : undefined}
          />
        </>
      ) : null}
    </>
  );
}
