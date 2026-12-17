type Description = { size: string; angle: string };

/** A narrow canvas needs a state cue, not the inspector's technical readout. */
export function placementBadgeLines(valid: boolean, compact: boolean, description: Description) {
  const mark = valid ? '✓' : '×';
  return compact ? [mark] : [valid ? '✓ Ready' : '× Cannot place', `${description.size} · ${description.angle}`];
}
