import { requestGeminiInpaint } from './inpaint-transport.js';
import { createRasterSurface } from './raster-surface.js';
import type { InpaintRegion } from './inpaint-region.js';
import type { InpaintGenerationOptions, InpaintGenerationPorts } from './inpaint-generation-types.js';

export async function generateInpaintRegion(
  region: InpaintRegion,
  options: InpaintGenerationOptions,
  ports: InpaintGenerationPorts,
) {
  const { crop, cropMask, bounds, sx, sy } = region;
  const { canvas, context } = crop;
  const { width, height } = canvas;
  if (!ports.current() || options.signal.aborted) return null;
  if (!options.gemini) {
    ports.status('Repairing locally — nothing is uploaded…');
    return ports.local(canvas, cropMask.canvas, options.signal, options.texture, options.blend);
  }
  const seam = await ports.loadSeam();
  if (!ports.current() || options.signal.aborted) return null;
  const seamMask = cropMask.context.getImageData(0, 0, width, height);
  const original = context.getImageData(0, 0, width, height);
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  cropMask.context.globalCompositeOperation = 'source-in';
  cropMask.context.fillStyle = '#fff';
  cropMask.context.fillRect(0, 0, width, height);
  cropMask.context.globalCompositeOperation = 'destination-over';
  cropMask.context.fillStyle = '#000';
  cropMask.context.fillRect(0, 0, width, height);
  ports.status('Generating with private Workbench Gemini…');
  const generated = await requestGeminiInpaint(
    {
      prompt: options.prompt,
      image: canvas.toDataURL('image/jpeg', 0.92).split(',')[1],
      mask: cropMask.canvas.toDataURL('image/jpeg', 1).split(',')[1],
      signal: options.signal,
    },
    ports,
  );
  if (!generated) return null;
  ports.status('Matching the generated edges to the image…');
  const aligned = createRasterSurface(ports.makeCanvas, width, height);
  aligned.context.drawImage(generated, 0, 0, width, height);
  const pixels = aligned.context.getImageData(0, 0, width, height);
  const radius = seam.seamRadius(Math.min(bounds.width * sx, bounds.height * sy), options.blend);
  const blended = seam.matchSeam(width, height, original.data, pixels.data, seamMask.data, radius, true);
  aligned.context.putImageData(ports.imageData(blended, width, height), 0, 0);
  return aligned.canvas;
}
