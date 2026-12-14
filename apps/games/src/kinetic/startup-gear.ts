const pressureAngle = Math.PI / 9;
const moduleSize = 4;
const toothClearance = 0.5;
const involute = (angle: number) => Math.tan(angle) - angle;
const polar = (radius: number, angle: number): [number, number] => [
  Number((radius * Math.cos(angle)).toFixed(3)),
  Number((radius * Math.sin(angle)).toFixed(3)),
];

// Sample involute flanks with backlash and a relieved root below the base circle.
export function gearOutline(teeth: number): [number, number][] {
  const pitch = (teeth * moduleSize) / 2;
  const base = pitch * Math.cos(pressureAngle);
  const root = pitch - 1.25 * moduleSize;
  const tip = pitch + moduleSize;
  const step = (2 * Math.PI) / teeth;
  const halfThickness = step / 4 - toothClearance / pitch;
  const halfAngle = (radius: number) =>
    halfThickness + involute(pressureAngle) - involute(Math.acos(base / Math.max(base, radius)));
  const flank = Array.from({ length: 9 }, (_, index) => base + ((tip - base) * index) / 8);
  const radii = [root, ...flank];
  const rootAngle = halfAngle(root);
  return Array.from({ length: teeth }, (_, tooth) => {
    const center = tooth * step;
    return [
      ...radii.map((radius) => polar(radius, center - halfAngle(radius))),
      polar(tip, center),
      ...radii.slice().reverse().map((radius) => polar(radius, center + halfAngle(radius))),
      ...[1, 2, 3].map((index) => polar(root, center + rootAngle + ((step - 2 * rootAngle) * index) / 4)),
    ];
  }).flat();
}

// Leave an open sector facing the other gear so the dotted arcs do not cross.
export function gearGuide(radius: number, facing: number): string {
  const cut = (Math.PI * 48) / 180;
  const start = polar(radius, facing + cut);
  const end = polar(radius, facing - cut);
  return `M${start.join(' ')} A${radius} ${radius} 0 1 1 ${end.join(' ')}`;
}
