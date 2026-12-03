function ellipse(g: CanvasRenderingContext2D, color: string, x: number, y: number, rx: number, ry: number) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}
export function paintHamster(g: CanvasRenderingContext2D, angle: number) {
  g.save();
  g.fillStyle = '#172c3c';
  g.beginPath();
  g.arc(0, 0, 42, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#a5b8c8';
  g.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    g.rotate(Math.PI / 8);
    g.beginPath();
    g.moveTo(0, -35);
    g.lineTo(0, -44);
    g.stroke();
  }
  g.rotate(-angle);
  const bob = Math.sin(angle * 8) * 1.4;
  g.translate(0, bob);
  ellipse(g, '#c3915e', -6, 15, 18, 12);
  ellipse(g, '#e1b482', 11, 10, 11, 10);
  ellipse(g, '#e5b984', 5, 0, 4, 5);
  ellipse(g, '#e5b984', 16, 0, 4, 5);
  ellipse(g, '#f8d5ad', 6, 15, 11, 6);
  ellipse(g, '#2d231e', 15, 7, 2, 2);
  ellipse(g, '#563b30', 21, 12, 2.5, 2);
  ellipse(g, '#efc291', -12, 24, 6, 3);
  ellipse(g, '#efc291', 9, 24, 6, 3);
  g.restore();
}
