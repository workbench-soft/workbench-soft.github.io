const previewStyle = {
  position: 'absolute',
  left: '0',
  top: '0',
  maxWidth: 'none',
  maxHeight: 'none',
  transformOrigin: '0 0',
  display: 'block',
  touchAction: 'none',
};

/** Mount the raster itself, then restore its own inline style on detach without touching pixels. */
export function attachPreviewCanvas(host: HTMLElement, canvas: HTMLCanvasElement) {
  if (canvas.parentNode || canvas.ownerDocument !== host.ownerDocument) throw new Error('Expected detached preview.');
  const style = canvas.getAttribute('style');
  Object.assign(canvas.style, previewStyle, { width: `${canvas.width}px`, height: `${canvas.height}px` });
  host.append(canvas);
  return () => {
    canvas.remove();
    if (style === null) canvas.removeAttribute('style');
    else canvas.setAttribute('style', style);
  };
}
