export type PreviewGeometry = {
  left: number;
  top: number;
  width: number;
  height: number;
  imageWidth: number;
  imageHeight: number;
};
export type ClientPoint = { clientX: number; clientY: number };

// Geometry describes the painted image, excluding any letterboxing or chrome.
export function liquifyPreviewPoint(point: ClientPoint, view: PreviewGeometry, captured = false) {
  const { left, top, width, height, imageWidth, imageHeight } = view;
  if (
    ![left, top, width, height, imageWidth, imageHeight, point.clientX, point.clientY].every(Number.isFinite) ||
    Math.min(width, height, imageWidth, imageHeight) <= 0
  )
    return null;
  const x = (point.clientX - left) / width;
  const y = (point.clientY - top) / height;
  if (!captured && (x < 0 || y < 0 || x >= 1 || y >= 1)) return null;
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  return { x: clamp(x) * imageWidth, y: clamp(y) * imageHeight };
}
