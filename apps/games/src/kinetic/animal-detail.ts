import type { AnimalProfile } from '../shared/machine-animal-profile.ts';

type Size = { w: number; h: number };

// Faces and marks over the plain body: ears, an eye and a tail, a head, a lid or a blade.
export function paintAnimal(g: CanvasRenderingContext2D, animal: AnimalProfile, { w, h }: Size, flip?: boolean) {
  g.save();
  if (flip) g.scale(-1, 1);
  g.lineWidth = 2;
  g.strokeStyle = '#2b2622';
  g.fillStyle = '#2b2622';
  g.beginPath();
  if (animal.mode === 'mouse' || animal.mode === 'cat' || animal.mode === 'lizard') {
    const ear = animal.mode === 'cat' ? h * 0.35 : h * 0.3;
    g.moveTo(w * 0.22, -h / 2);
    g.lineTo(w * 0.3, -h / 2 - ear);
    g.lineTo(w * 0.38, -h / 2);
    g.moveTo(-w / 2, 0);
    g.quadraticCurveTo(-w / 2 - 6, -h * 0.6, -w / 2 - 2, -h);
    g.stroke();
    g.beginPath();
    g.arc(w * 0.36, -h * 0.1, 2, 0, Math.PI * 2);
    g.fill();
  } else if (animal.mode === 'pedestrian') {
    g.arc(0, -h * 0.34, w * 0.3, 0, Math.PI * 2);
    g.moveTo(0, -h * 0.1);
    g.lineTo(w * 0.4, h * 0.08);
    g.stroke();
  } else if (animal.mode === 'monkey') {
    g.arc(0, 0, w * 0.32, 0, Math.PI * 2);
    g.moveTo(0, 0);
    g.lineTo(0, -h * 0.4);
    g.stroke();
    g.beginPath();
    g.arc(0, -h * 0.4, w * 0.1, 0, Math.PI * 2);
    g.fill();
  } else if (animal.mode === 'curtain') {
    for (const x of [-w * 0.25, 0, w * 0.25]) {
      g.moveTo(x, -h / 2 + 4);
      g.lineTo(x, h / 2 - 4);
    }
    g.stroke();
  } else if (animal.mode === 'food') {
    g.moveTo(-w / 2 + 2, -h * 0.3);
    g.lineTo(w / 2 - 2, -h * 0.3);
    g.stroke();
  } else {
    g.moveTo(w * 0.2, -h / 2 + 3);
    g.lineTo(w / 2 - 3, 0);
    g.lineTo(w * 0.2, h / 2 - 3);
    g.stroke();
  }
  g.restore();
}
