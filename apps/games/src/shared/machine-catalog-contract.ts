import { PARTS, type Kind } from './machine.ts';
import { initialBodyType, collisionProxy, sensorFixture } from './machine-body-contract.ts';
import { checkedMaterial, PHYSICAL_PARAMETERS } from './machine-physical-parameters.ts';
import { partPorts } from './machine-ports.ts';
import { defaultOrientation, mechanismActions, ROTATION_STEP } from './machine-mechanism-actions.ts';
import { instanceParameters } from './machine-instance-parameters.ts';

export const CATALOG_CONTRACT_VERSION = 1;

// Resolve metadata from the same definitions used by the solver and editor.
// Asset keys identify procedural renderers, not external model files.
export function mechanismContract(kind: Kind) {
  const spec = PARTS[kind];
  return {
    schemaVersion: CATALOG_CONTRACT_VERSION,
    kind,
    localizationKey: 'kinetic.part.' + kind,
    displayName: spec.name,
    category: spec.category,
    description: spec.detail ?? spec.name,
    geometry: collisionProxy(spec),
    bodyType: initialBodyType(spec),
    sensor: sensorFixture(spec),
    material: checkedMaterial(kind, spec),
    physicalBounds: PHYSICAL_PARAMETERS,
    ports: partPorts(kind),
    parameters: instanceParameters(kind),
    orientation: { default: defaultOrientation(kind), step: ROTATION_STEP, unit: 'rad' },
    actions: mechanismActions(kind),
    render: { icon: kind, model: kind },
  } as const;
}
