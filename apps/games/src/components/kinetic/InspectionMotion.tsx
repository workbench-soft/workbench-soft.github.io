import type { PartObservation } from '../../shared/machine-inspection.ts';
import { inspectionPanelCopy } from './inspection-panel-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
export const inspectionNumber = (value: number) => formatter.format(value);
export function InspectionMotion({ value }: { value: PartObservation }) {
  const speed = Math.hypot(value.vx, value.vy);
  const direction = ((Math.atan2(value.vy, value.vx) * 180) / Math.PI + 360) % 360;
  const t = inspectionPanelCopy();
  const rows = [
    [t.speed, inspectionNumber(speed) + ' px/s'],
    [t.direction, speed ? fill(t.clockwise, { deg: inspectionNumber(direction) }) : t.stationary],
    [t.vx, inspectionNumber(value.vx) + ' px/s'],
    [t.vy, inspectionNumber(value.vy) + ' px/s'],
    [t.angular, inspectionNumber(value.spin) + ' rad/s'],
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
