import type { PresencePeer } from '../collaboration/presence-types';
import { isRetouchKind } from './retouch-stroke.js';

export type PresenceView = { x: number; y: number; zoom: number; width: number; height: number };

export function renderSharedPresence(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  view: PresenceView,
  peers: readonly PresencePeer[],
) {
  context.clearRect(0, 0, width, height);
  if (![view.x, view.y, view.zoom].every(Number.isFinite) || view.zoom <= 0) return;
  for (const peer of peers.slice(0, 32)) {
    context.save();
    context.beginPath();
    context.rect(view.x, view.y, view.width * view.zoom, view.height * view.zoom);
    context.clip();
    context.strokeStyle = peer.user.color;
    if (peer.selection) {
      const { x, y, w, h } = peer.selection;
      context.lineWidth = 1.5;
      context.setLineDash([5, 4]);
      context.strokeRect(view.x + x * view.zoom, view.y + y * view.zoom, w * view.zoom, h * view.zoom);
      context.setLineDash([]);
    }
    const stroke = peer.stroke;
    if (stroke?.points.length) {
      const first = stroke.points[0];
      const last = stroke.points.at(-1)!;
      const x = view.x + first.x * view.zoom,
        y = view.y + first.y * view.zoom;
      const dx = (last.x - first.x) * view.zoom,
        dy = (last.y - first.y) * view.zoom;
      // The eraser and the retouch tools have no color of their own.
      const plain = stroke.tool === 'eraser' || isRetouchKind(stroke.tool);
      context.strokeStyle = plain ? peer.user.color : stroke.color;
      context.globalAlpha = Math.max(0.2, stroke.opacity) * 0.6;
      context.lineWidth = Math.max(1, stroke.width * view.zoom);
      context.lineCap = context.lineJoin = 'round';
      context.beginPath();
      if (stroke.tool === 'rect') context.rect(x, y, dx, dy);
      else if (stroke.tool === 'ellipse')
        context.ellipse(x + dx / 2, y + dy / 2, Math.abs(dx / 2), Math.abs(dy / 2), 0, 0, Math.PI * 2);
      else {
        context.moveTo(x, y);
        for (const point of stroke.points) context.lineTo(view.x + point.x * view.zoom, view.y + point.y * view.zoom);
        if (stroke.points.length === 1) context.lineTo(x + 0.01, y);
      }
      context.stroke();
    }
    context.restore();
    if (!peer.cursor) continue;
    const x = view.x + peer.cursor.x * view.zoom,
      y = view.y + peer.cursor.y * view.zoom;
    if (x < 0 || y < 0 || x > width || y > height) continue;
    context.save();
    context.fillStyle = peer.user.color;
    context.strokeStyle = '#141310';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 4, y + 15);
    context.lineTo(x + 8, y + 9);
    context.lineTo(x + 15, y + 7);
    context.closePath();
    context.fill();
    context.stroke();
    context.font = '12px system-ui';
    const label = peer.user.name.length > 24 ? peer.user.name.slice(0, 23) + '…' : peer.user.name;
    const labelWidth = Math.min(180, context.measureText(label).width + 12);
    const left = Math.max(0, Math.min(width - labelWidth, x + 14)),
      top = Math.max(0, Math.min(height - 24, y + 12));
    context.fillStyle = '#141310';
    context.fillRect(left, top, labelWidth, 22);
    context.fillStyle = '#f7f1e6';
    context.fillText(label, left + 6, top + 15, labelWidth - 12);
    context.restore();
  }
}
