export type StrokeProfile = Readonly<
  { kind: 'beam'; width: number; height: number } | { kind: 'chute'; width: number; wall: number; rimHeight: number }
>;

type SectionPoint = readonly [side: number, up: number];
export type ProfileSection = { ring: readonly SectionPoint[]; cap: readonly number[]; outerWidth: number };

const dimension = (n: number) => Number.isFinite(n) && n >= 0.5 && n <= 32768;

/** The profile plane uses side and up; the chute centreline is its rolling surface. */
export function profileSection(profile: StrokeProfile): ProfileSection | undefined {
  const half = profile.width / 2;
  if (!dimension(profile.width)) return undefined;
  if (profile.kind === 'beam') {
    if (!dimension(profile.height)) return undefined;
    const h = profile.height / 2;
    return {
      ring: [
        [-half, -h],
        [half, -h],
        [half, h],
        [-half, h],
      ],
      cap: [0, 1, 2, 0, 2, 3],
      outerWidth: Math.max(profile.width, profile.height),
    };
  }
  if (profile.kind !== 'chute') return undefined;
  const { wall, rimHeight: h } = profile;
  if (!dimension(wall) || !dimension(h) || !dimension(profile.width - 2 * wall) || h + wall > 32768) return undefined;
  const inner = half - wall;
  return {
    ring: [
      [-half, -wall],
      [half, -wall],
      [half, 0],
      [half, h],
      [inner, h],
      [inner, 0],
      [-inner, 0],
      [-inner, h],
      [-half, h],
      [-half, 0],
    ],
    // Floor and two rims. The clear space above the floor is not triangulated.
    cap: [0, 1, 2, 0, 2, 5, 0, 5, 6, 0, 6, 9, 2, 3, 4, 2, 4, 5, 6, 7, 8, 6, 8, 9],
    outerWidth: Math.max(profile.width, h + wall),
  };
}
