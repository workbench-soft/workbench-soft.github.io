import { CompoundPartIcon } from './CompoundPartIcon.tsx';
import { circuitLabel } from '../../shared/machine-circuit-label.ts';
import { PARTS, type Kind } from '../../shared/machine.ts';
import { MagneticIcon } from './MagneticIcon.tsx';
import { BalloonIcon } from './BalloonIcon.tsx';
import { PneumaticIcon } from './PneumaticIcon.tsx';
import { BasicPartIcon, isBasicIcon } from './BasicPartIcon.tsx';

export function PartIcon({ kind }: { kind: Kind }) {
  if (isBasicIcon(kind)) return <BasicPartIcon kind={kind} />;
  const p = PARTS[kind];
  const label = circuitLabel(p.signal, p.countTarget),
    hoist = kind === 'liftingBlock' || p.hoistRatio;
  const width = Math.min(76, p.w / 2);
  const height = Math.min(48, p.h / 2);
  return (
    <svg viewBox="0 0 100 64" aria-hidden="true">
      {p.buoyancy ? (
        <BalloonIcon color={p.color} />
      ) : p.fixtures ? (
        <CompoundPartIcon boxes={p.fixtures} color={p.color} toy={p.toy} scale={Math.min(76 / p.w, 48 / p.h, 0.5)} />
      ) : p.round ? (
        <circle cx="50" cy="32" r={Math.min(25, p.w / 2)} fill={p.color} />
      ) : (
        <rect x={50 - width / 2} y={32 - height / 2} width={width} height={height} rx="3" fill={p.color} />
      )}
      {p.oneWay ? <path d="M24 23h52" stroke="#e9f8ff" strokeWidth="3" /> : null}
      {p.massOffsetX !== undefined ? (
        <circle cx={50 + (p.massOffsetX * width) / p.w} cy="32" r="3" fill="#182b40" />
      ) : null}
      {p.belt !== undefined ? (
        <path
          d={p.belt > 0 ? 'M24 32h48l-8-6m8 6-8 6' : 'M76 32H28l8-6m-8 6 8 6'}
          stroke="#182b40"
          strokeWidth="3"
          fill="none"
        />
      ) : null}
      {p.spring || p.compliant || p.catapult ? (
        <path d="M30 32l7-8 7 16 7-16 7 16 7-8h5" stroke="#182b40" fill="none" />
      ) : null}
      {p.winch ? <circle cx="50" cy="32" r="10" stroke="#182b40" strokeWidth="3" fill="none" /> : null}
      {p.winch?.payout ? <circle cx="50" cy="32" r="4" stroke="#182b40" strokeWidth="2" fill="none" /> : null}
      {hoist ? <path d="M26 32h48M26 32v20M74 32v20" stroke="#182b40" fill="none" /> : null}
      {p.weldMount ? <rect x="43" y="27" width="14" height="10" fill="#182b40" /> : null}
      {p.rack ? <path d="M20 32l5-6 5 12 5-12 5 12 5-12 5 12 5-6h20" stroke="#182b40" fill="none" /> : null}
      {p.slide && !p.rack ? <path d="M35 32h30l-6-5m6 5-6 5" stroke="#182b40" strokeWidth="2" fill="none" /> : null}
      {p.pivot ? <circle cx={50 + ((p.pivotOffset ?? 0) * width) / p.w} cy="32" r="6" fill="#182b40" /> : null}
      {p.field === 'magnet' ? <MagneticIcon kind={kind} /> : null}
      {p.pneumatic ? <PneumaticIcon profile={p.pneumatic} /> : null}
      {p.field === 'fan' ? <path d="M44 22v20l14-10Z" fill="#182b40" /> : null}
      {label ? (
        <text x="50" y="36" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#182b40">
          {label}
        </text>
      ) : null}
      {p.signal === 'sensor' ? (
        <path d="M28 32h44" stroke="#182b40" strokeWidth="3" strokeDasharray={p.sensorMode ? undefined : '4 3'} />
      ) : null}
      {p.sensorMode === 'pressure' || (p.sensorMode === 'limit' && p.rockAngle === undefined) ? (
        <text x="50" y="26" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#182b40">
          {p.sensorMode === 'pressure' ? p.sensorMass + ' kg' : 'LIMIT'}
        </text>
      ) : null}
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
      {kind === 'switchedHamster' ? (
        <>
          <ellipse cx="48" cy="35" rx="10" ry="7" fill="#182b40" />
          <circle cx="57" cy="31" r="6" fill="#182b40" />
          <circle cx="55" cy="24" r="3" fill="#182b40" />
          <path d="M67 23l-4 7h4l-3 7" stroke="#f8f2cd" fill="none" strokeWidth="2" />
        </>
      ) : null}
      {p.motor !== undefined && kind !== 'switchedHamster' ? (
        <>
          <circle cx="50" cy="32" r="5" fill="#111923" />
          <path d="M50 32 L67 32" stroke="#111923" strokeWidth="3" />
        </>
      ) : null}
    </svg>
  );
}
