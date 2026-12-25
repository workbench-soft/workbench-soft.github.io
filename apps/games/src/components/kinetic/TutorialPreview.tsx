import { useState } from 'preact/hooks';
import type { TutorialCopy } from '../../kinetic/tutorial-copy.ts';

export function TutorialPreview({ copy }: { copy: TutorialCopy }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div class="tutorial-preview" data-playing={playing}>
      <svg viewBox="0 0 400 128" aria-hidden="true" focusable="false">
        <path d="M20 102H380M80 20V102M160 20V102M240 20V102M320 20V102" stroke="#405365" stroke-dasharray="2 6" />
        <path d="M50 60L182 90" stroke="#9fd9c7" stroke-width="12" stroke-linecap="round" />
        <circle class="tutorial-preview-ball" cx="65" cy="38" r="15" fill="#f6b85b" stroke="#fff0cd" stroke-width="2" />
        <g class="tutorial-preview-wheel">
          <circle cx="310" cy="72" r="30" fill="#29415d" stroke="#a8c5fa" stroke-width="6" />
          <path d="M310 45V99M283 72H337" stroke="#a8c5fa" stroke-width="4" />
        </g>
        <path d="M198 91H255" stroke="#a9b9ca" stroke-width="2" stroke-dasharray="4 5" />
        <path d="M246 85L255 91L246 97" fill="none" stroke="#a9b9ca" stroke-width="2" />
      </svg>
      <button type="button" aria-pressed={playing} onClick={() => setPlaying(!playing)}>
        {playing ? copy.previewStop : copy.preview}
      </button>
    </div>
  );
}
