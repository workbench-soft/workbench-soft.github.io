import type { UiText } from './text/en';

type Find = (text: UiText) => string;

const upscale: Find = ({ job }) => job.failed;
const repair: Find = ({ inpaint }) => inpaint.failed;
const canvas: Find = ({ action }) => action.noCanvas;

/** Checks deep in the engine name a detail that a person can't act on, so a translation shares the text of the command. */
export const engineFaults: Record<string, Find> = {
  'Upscaling failed.': upscale,
  'Neural inference unavailable.': upscale,
  'Invalid neural upscale request.': upscale,
  'The neural model did not return an output tensor.': upscale,
  'Unexpected neural model output dimensions.': upscale,
  'The neural model returned invalid pixel values.': upscale,
  'Invalid neural tile dimensions.': upscale,
  'Invalid neural image pixels.': upscale,
  'Neural tile exceeds the 32 MiB processing budget.': upscale,
  'The neural runtime returned an invalid response. Try again or choose another model.': ({ job }) => job.badAnswer,
  'Could not encode the PNG.': ({ job }) => job.noPng,
  'Invalid repair region.': repair,
  'Local repair request is invalid.': repair,
  'The original layer is unavailable.': repair,
  'The selection canvas is unavailable.': canvas,
  'The repair canvas is unavailable.': canvas,
};
