export function paintBalloon(g: CanvasRenderingContext2D, radius: number) {
  g.beginPath();
  g.moveTo(0, radius - 1);
  g.lineTo(-5, radius + 7);
  g.lineTo(5, radius + 7);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(0, radius + 7);
  g.bezierCurveTo(-8, radius + 16, 8, radius + 21, 0, radius + 30);
  g.stroke();
}
