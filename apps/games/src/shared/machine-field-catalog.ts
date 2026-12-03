import { structure, type PartSpec } from './machine-materials.ts';

function field(name: string, kind: 'magnet' | 'fan', color: string, detail: string, switched = false): PartSpec {
  return {
    ...structure(name, kind === 'magnet' ? 54 : 46, kind === 'magnet' ? 54 : 78, color),
    category: 'Power',
    field: kind,
    signal: switched ? 'actuator' : undefined,
    detail,
  };
}

export const FIELD_PARTS = {
  steelMagnet: field('Steel magnet', 'magnet', '#e58c94', 'Attracts steel bearings only, up to 160 px and 100 N.'),
  ironMagnet: field('Iron magnet', 'magnet', '#d29da9', 'Attracts iron weights only, up to 280 px and 150 N.'),
  narrowFan: field('Narrow blower', 'fan', '#8ddbd3', 'Focused airflow: 280 px, 60° cone, up to 90 N.'),
  wideFan: field('Wide blower', 'fan', '#a4d8b7', 'Broad airflow: 160 px, 120° cone, up to 65 N.'),
  switchedSteelMagnet: field(
    'Switched steel magnet',
    'magnet',
    '#e58c94',
    'Steel-only magnet, active when wired high.',
    true,
  ),
  switchedNarrowFan: field(
    'Switched narrow blower',
    'fan',
    '#8ddbd3',
    'Focused airflow, active when wired high.',
    true,
  ),
} as const;
