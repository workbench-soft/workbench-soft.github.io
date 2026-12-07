import { plainCorrectionObject } from './color-correction-schema.js';
import { prepareCorrectionProject } from './color-correction-project.js';
import { validateCorrectionStack, maxCorrectionRecords, type CorrectionStack } from './color-correction-stack.js';

type Project = { format: string; version: number; width: number; height: number; layers: readonly unknown[] };

function compositionSize(project: Record<string, unknown>) {
  const { width, height } = project;
  if (
    project.format !== 'workbench-paint' ||
    typeof width !== 'number' ||
    typeof height !== 'number' ||
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 8192 ||
    height > 8192 ||
    width * height > 8_000_000 ||
    !Array.isArray(project.layers) ||
    !project.layers.length ||
    project.layers.length > 32
  )
    throw new RangeError('Invalid composition project dimensions or layer count.');
  return { width, height };
}

function validateCompositionStack(value: unknown, size: { width: number; height: number }): CorrectionStack {
  // Whole-composition records are unmasked. Selection masks remain layer-owned.
  if (plainCorrectionObject(value) && Array.isArray(value.records) && value.records.length <= maxCorrectionRecords) {
    for (const record of value.records as unknown[]) {
      if (!plainCorrectionObject(record)) throw new TypeError('Invalid composition correction record.');
      if (Object.hasOwn(record, 'mask')) throw new TypeError('Composition corrections cannot contain selection masks.');
    }
  }
  return validateCorrectionStack(value, size);
}

// Both portable and recovery encoders pass their existing encoded project here.
// Keep original layer raster references and leave projects without adjustments unchanged.
export function encodeCompositionProject<T extends Project>(project: T, correction?: CorrectionStack) {
  if ((project.version !== 1 && project.version !== 2) || Object.hasOwn(project, 'compositionCorrection'))
    throw new TypeError('Expected a base Paint project.');
  if (!correction) return project;
  const validated = validateCompositionStack(correction, compositionSize(project));
  return { ...project, version: 3 as const, compositionCorrection: validated };
}

// The caller must retain the document stack separately from the legacy raster payload.
export function prepareCompositionProject(value: unknown) {
  if (!plainCorrectionObject(value) || (value.version !== 3 && !Object.hasOwn(value, 'compositionCorrection')))
    return { ...prepareCorrectionProject(value), compositionCorrection: undefined };
  if (value.version !== 3 || !Object.hasOwn(value, 'compositionCorrection'))
    throw new TypeError('Composition correction requires project version three.');
  const size = compositionSize(value);
  const { compositionCorrection, ...base } = value;
  const validated = validateCompositionStack(compositionCorrection, size);
  return { ...prepareCorrectionProject({ ...base, version: 2 }), compositionCorrection: validated };
}
