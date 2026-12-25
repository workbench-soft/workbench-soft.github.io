import type { UiText } from './text/en';

type Find = (text: UiText) => string;

const upscale: Find = ({ job }) => job.failed;
const repair: Find = ({ inpaint }) => inpaint.failed;
const change: Find = ({ fault }) => fault.broken;
const toolOff: Find = ({ fault }) => fault.toolOff;
const pending: Find = ({ people }) => people.pending;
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
  '{0} local change awaiting server confirmation.': pending,
  '{0} local changes awaiting server confirmation.': pending,
  'Review the artwork before sharing.': ({ room }) => room.shareHelp,
  'Finish the current edit before capturing the shared project.': ({ room }) => room.busy,
  'Finish the current edit before changing the shared generation.': ({ fault }) => fault.finishFirst,
  'Unsupported shared layer property.': change,
  'Invalid shared project status.': change,
  'No rejected recovery copy is open.': change,
  'The editor does not support shared corrections.': change,
  '{0} bytes': ({ room }) => room.bytes,
  'This action is unavailable in the shared project.': toolOff,
  'This action is not connected to shared editing. Leave the shared project to use it locally.': toolOff,
  'Shared editing is paused.': ({ fault }) => fault.paused,
  'Cached shared artwork is read only.': ({ fault }) => fault.readOnly,
  'Shared project is read-only.': ({ fault }) => fault.viewOnly,
  'The original layer is unavailable.': repair,
  'The selection canvas is unavailable.': canvas,
  'The repair canvas is unavailable.': canvas,
};

// The checks of a shared document start with its parts. A person sees one text for all of them.
const parts =
  /^(An immutable|A (new )?shared|Conflicting|Correction|Duplicate|Layer (edits|revision|target|writer)|Malformed|Raster|Room|Shared|The shared|Unexpected room) [^·]*\.$/;
export const roomFault = (message: string) => (parts.test(message) ? change : undefined);
