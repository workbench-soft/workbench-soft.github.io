import { srOnly } from './sr-only.ts';

/** The visible state also shows each save. Only a new phase is worth saying. */
export const PhaseAnnouncement = ({ label }: { label: string }) => (
  <output id="phase-announcement" style={srOnly}>
    {label}
  </output>
);
