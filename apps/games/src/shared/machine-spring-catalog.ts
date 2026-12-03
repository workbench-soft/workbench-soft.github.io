import { structure, type PartSpec } from './machine-materials.ts';

function anchor(name: string, color: string, frequency: number, damping: number): PartSpec {
  return {
    ...structure(name, 28, 28, color, 0.45, 0.18, true),
    spring: { frequency, damping },
    detail:
      'Connect to a loose load. Rest length is set when connected; frequency and damping govern compression and extension.',
  };
}

export const SPRING_PARTS = {
  softSpring: anchor('Soft spring anchor', '#d3b28a', 0.8, 0.25),
  stiffSpring: anchor('Stiff spring anchor', '#a1b7c9', 6, 0.55),
  dampedSpring: anchor('Damped suspension anchor', '#90bca6', 0.8, 1),
} as const;
