import type { PartObservation } from '../../shared/machine-inspection.ts';

const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
export const inspectionNumber = (value: number) => formatter.format(value);
export function InspectionMotion({ value }: { value: PartObservation }) {
  const speed = Math.hypot(value.vx, value.vy);
  const direction = ((Math.atan2(value.vy, value.vx) * 180) / Math.PI + 360) % 360;
  const rows = [
    ['Speed', inspectionNumber(speed) + ' px/s'],
    ['Direction', speed ? inspectionNumber(direction) + '° clockwise from right' : 'Stationary'],
    ['Velocity X', inspectionNumber(value.vx) + ' px/s'],
    ['Velocity Y', inspectionNumber(value.vy) + ' px/s'],
    ['Angular velocity', inspectionNumber(value.spin) + ' rad/s'],
  ];
  return (
    <dl class="inspection-values">
      {rows.map(([label, reading]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{reading}</dd>
        </div>
      ))}
    </dl>
  );
}
