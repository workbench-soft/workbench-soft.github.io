import type { ToyProfile } from '../shared/machine-toy-profile.ts';

export function paintToy(graphics: CanvasRenderingContext2D, profile: ToyProfile) {
  graphics.save();
  graphics.fillStyle = '#182b40';
  if (profile.mode === 'jump') {
    graphics.fillRect(-19, 6, 38, 5);
    graphics.fillRect(-14, 12, 28, 3);
  } else {
    for (const x of [-profile.axleX, profile.axleX]) {
      graphics.beginPath();
      graphics.arc(x, profile.axleY, profile.radius, 0, Math.PI * 2);
      graphics.fill();
      graphics.strokeStyle = '#b8cee0';
      graphics.lineWidth = 2;
      graphics.beginPath();
      graphics.arc(x, profile.axleY, profile.radius * 0.43, 0, Math.PI * 2);
      graphics.stroke();
    }
  }
  graphics.restore();
}
