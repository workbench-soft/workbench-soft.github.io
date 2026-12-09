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
  precisionJet: field(
    'Precision air jet',
    'fan',
    '#8dc0c4',
    'A long 40° airflow cone reaches up to 320 px and peaks at 95 N.',
  ),
  gentleFan: field('Gentle blower', 'fan', '#a4d7cb', 'Short, broad airflow reaches 120 px at up to 28 N.'),
  mixedMetalRepeller: field(
    'Mixed-metal repeller',
    'magnet',
    '#bba1d6',
    'Pushes both steel bearings and iron weights out to 190 px, up to 110 N.',
  ),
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
  steelRepeller: field(
    'Steel repeller',
    'magnet',
    '#bd9ee2',
    'Repels steel bearings only, up to 160 px and 100 N. Outward arrows show the force direction.',
  ),
  ironRepeller: field(
    'Iron repeller',
    'magnet',
    '#a7a7de',
    'Repels iron weights only, up to 280 px and 150 N. Other materials are unaffected.',
  ),
  switchedSteelRepeller: field(
    'Switched steel repeller',
    'magnet',
    '#bd9ee2',
    'Repels steel bearings while wired high; low or disconnected switches the field off.',
    true,
  ),
  switchedIronRepeller: field(
    'Switched iron repeller',
    'magnet',
    '#a7a7de',
    'Repels iron weights while wired high; low or disconnected switches the field off.',
    true,
  ),
} as const;
