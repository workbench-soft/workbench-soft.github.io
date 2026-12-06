type Ports = {
  result(): HTMLCanvasElement | null;
  encode(canvas: HTMLCanvasElement): Promise<Blob | null>;
  download(blob: Blob, name: string): void;
  status(message: string): void;
};

export function createUpscaleResultExport(ports: Ports) {
  let active: { canvas: HTMLCanvasElement } | null = null;
  return {
    cancel() {
      active = null;
    },
    async save() {
      const canvas = ports.result();
      if (!canvas || active?.canvas === canvas) return;
      const job = { canvas };
      active = job;
      const current = () => active === job && ports.result() === canvas;
      try {
        const blob = await ports.encode(canvas);
        if (!current()) return;
        if (!blob || blob.type !== 'image/png') throw new Error('Could not encode the PNG.');
        ports.download(blob, 'paint-upscaled-' + canvas.width + 'x' + canvas.height + '.png');
      } catch (error) {
        if (current()) ports.status(error instanceof Error ? error.message : 'Could not save the PNG.');
      } finally {
        if (active === job) active = null;
      }
    },
  };
}
