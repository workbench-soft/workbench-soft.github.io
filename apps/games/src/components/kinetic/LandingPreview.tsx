import { useState } from 'preact/hooks';
import { landingCopy } from '../../kinetic/landing-copy.ts';

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A short animated mechanism: a ball rolls down a ramp and topples three dominoes. */
export function LandingPreview({ locale }: { locale?: string }) {
  const t = landingCopy(locale);
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const run = () => {
    setPhase('idle');
    requestAnimationFrame(() => setPhase(reduced() ? 'done' : 'running'));
  };
  return (
    <figure class="landing-preview" data-phase={phase}>
      <svg viewBox="0 0 240 120" role="img" aria-label={t.previewLabel}>
        <path class="landing-ramp" d="M20 30 L120 88 L120 96 L20 38 Z" />
        <line class="landing-floor" x1="0" y1="112" x2="240" y2="112" />
        <circle class="landing-ball" cx="30" cy="22" r="9" />
        {[150, 176, 202].map((x, index) => (
          <rect
            key={x}
            class="landing-domino"
            style={{ animationDelay: 0.9 + index * 0.18 + 's', transformOrigin: x + 12 + 'px 112px' }}
            x={x}
            y="70"
            width="10"
            height="42"
            onAnimationEnd={index === 2 ? () => setPhase('done') : undefined}
          />
        ))}
      </svg>
      <figcaption>
        <button type="button" class="landing-run" onClick={run} disabled={phase === 'running'}>
          {phase === 'idle' ? t.preview : t.previewAgain}
        </button>
        <output aria-live="polite">{phase === 'done' ? t.previewDone : ''}</output>
      </figcaption>
    </figure>
  );
}
