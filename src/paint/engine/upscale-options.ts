import { upscalePlan } from './upscale-plan.js';

type Settings = { model: string; resolution: string; maximum: string; factor: string };

export function upscaleOptionsState(
  width: number,
  height: number,
  settings: Settings,
  models: Record<string, { size: string }>,
) {
  if (settings.model === 'seedvr2') {
    const short = Number(settings.resolution);
    const max = Number(settings.maximum);
    const valid = Number.isInteger(short) && Number.isInteger(max) && short >= 16 && max >= short && max <= 4096;
    return {
      valid,
      feedback: {
        dimensions: valid
          ? 'Target short edge ' + short + ' px · long edge up to ' + max + ' px'
          : 'Choose valid edges from 16 to 4096 px.',
        status: 'Private SeedVR2 · installed ComfyUI models are reused.',
      },
    };
  }
  const status = 'Models and runtime are downloaded once and saved on this device. Large images may take time.';
  try {
    const plan = upscalePlan(width, height, Number(settings.factor));
    return {
      valid: true,
      feedback: {
        dimensions:
          width +
          ' × ' +
          height +
          ' → ' +
          plan.width +
          ' × ' +
          plan.height +
          ' px · model ' +
          models[settings.model].size,
        status,
      },
    };
  } catch (error) {
    return {
      valid: false,
      feedback: { dimensions: error instanceof Error ? error.message : 'Invalid upscale options.', status },
    };
  }
}
