export function validEvidencePorts(type: unknown, source: unknown, target: unknown): boolean {
  if (type === 'pneumatic-pressure') return source === 'air-out' && target === 'air-in';
  if (type === 'signal-high' || type === 'signal-low')
    return source === 'signal-out' && (target === 'signal-in' || target === 'set' || target === 'reset');
  if (type === 'transmission-load' || type === 'transmission-power') return source === 'axle' && target === 'axle';
  return (
    (type === 'contact' || type === 'field' || type === 'gate' || type === 'hazard') &&
    source === undefined &&
    target === undefined
  );
}
