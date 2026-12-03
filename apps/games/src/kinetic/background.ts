import type { EditorState } from './state.ts';

export function paintBackground(s: EditorState) {
  const key = [s.board.width, s.board.height, s.ox, s.oy, s.scale, s.gridStep].join('/');
  if (s.backgroundContext && key === s.backgroundKey) {
    s.g.drawImage(s.backgroundCanvas, 0, 0, s.width, s.height);
    return;
  }
  const ctx = s.backgroundContext ?? s.g;
  if (s.backgroundContext) {
    s.backgroundCanvas.width = s.board.width;
    s.backgroundCanvas.height = s.board.height;
    ctx.setTransform(s.board.width / s.width, 0, 0, s.board.height / s.height, 0, 0);
  }
  const background = ctx.createRadialGradient(
    s.width / 2,
    s.height / 2,
    0,
    s.width / 2,
    s.height / 2,
    Math.max(s.width, s.height) * 0.7,
  );
  background.addColorStop(0, '#1c3344');
  background.addColorStop(1, '#0c1621');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, s.width, s.height);
  ctx.fillStyle = '#33485d';
  const grid = (s.gridStep || 24) * s.scale;
  const spacing = grid * Math.max(1, Math.ceil(16 / grid));
  for (let x = ((s.ox % spacing) + spacing) % spacing; x < s.width; x += spacing) {
    for (let y = ((s.oy % spacing) + spacing) % spacing; y < s.height; y += spacing) ctx.fillRect(x, y, 1, 1);
  }

  if (s.backgroundContext) {
    s.backgroundKey = key;
    s.g.drawImage(s.backgroundCanvas, 0, 0, s.width, s.height);
  }
}
