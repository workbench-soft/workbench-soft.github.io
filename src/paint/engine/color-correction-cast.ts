export type CastEvidence = {
  warm: number;
  cool: number;
  green: number;
  magenta: number;
};

const deadband = 0.008;
const requiredAgreement = 0.75;

export function recordCastEvidence(
  evidence: CastEvidence,
  red: number,
  green: number,
  blue: number,
  weight: number,
) {
  const temperature = red - blue;
  const tint = green - (red + blue) / 2;
  if (temperature > deadband) evidence.warm += weight;
  else if (temperature < -deadband) evidence.cool += weight;
  if (tint > deadband) evidence.green += weight;
  else if (tint < -deadband) evidence.magenta += weight;
}

// Neutral samples count against a global cast, as do samples with the opposite sign.
export function agreedCast(mean: number, positive: number, negative: number, count: number) {
  const support = mean > 0 ? positive : negative;
  return count > 0 && support >= count * requiredAgreement ? mean : 0;
}
