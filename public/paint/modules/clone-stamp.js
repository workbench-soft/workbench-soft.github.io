export function createCloneStamp(dab, snapshot, lc) {
  function cloneDab(p, g) {
    const r = g.width / 2,
      d = Math.ceil(g.width) + 2;
    if (dab.width !== d || dab.height !== d) {
      dab.width = d;
      dab.height = d;
    }
    const dc = dab.getContext('2d');
    dc.clearRect(0, 0, d, d);
    const center = d / 2;
    dc.drawImage(snapshot, -(p.x + g.offset.x - center), -(p.y + g.offset.y - center));
    dc.globalCompositeOperation = 'destination-in';
    const inner = r * (1 - g.feather);
    if (inner < r) {
      const gradient = dc.createRadialGradient(center, center, inner, center, center, r);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, '#ffffff00');
      dc.fillStyle = gradient;
      dc.fillRect(0, 0, d, d);
    } else {
      dc.fillStyle = '#fff';
      dc.beginPath();
      dc.arc(center, center, r, 0, Math.PI * 2);
      dc.fill();
    }
    dc.globalCompositeOperation = 'source-over';
    lc.drawImage(dab, p.x - center, p.y - center);
  }
  function cloneLine(a, b, g) {
    const distance = Math.hypot(b.x - a.x, b.y - a.y),
      steps = Math.max(1, Math.ceil(distance / Math.max(1, g.width * 0.12)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      cloneDab({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, g);
    }
  }
  return { cloneDab, cloneLine };
}
