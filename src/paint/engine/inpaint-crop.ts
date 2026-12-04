type Bounds = { left: number; top: number; width: number; height: number };

export function inpaintCropGeometry(bounds: Bounds, w: number, h: number, texture: boolean, gemini: boolean) {
  const pad = Math.max(32, Math.ceil(Math.max(bounds.width, bounds.height) * (texture ? 1.5 : 0.2)));
  const side = Math.max(bounds.width, bounds.height) + pad * 2;
  const x = gemini ? Math.floor(bounds.left + bounds.width / 2 - side / 2) : Math.max(0, bounds.left - pad);
  const y = gemini ? Math.floor(bounds.top + bounds.height / 2 - side / 2) : Math.max(0, bounds.top - pad);
  const cropWidth = gemini ? side : Math.min(w, bounds.left + bounds.width + pad) - x;
  const cropHeight = gemini ? side : Math.min(h, bounds.top + bounds.height + pad) - y;
  const scale = Math.min(1, 1024 / Math.max(cropWidth, cropHeight));
  return { x, y, cropWidth, cropHeight, scale };
}
