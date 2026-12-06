import { starterCopy } from '../../kinetic/starter-copy.ts';
import { starterExamples, type StarterExample } from '../../kinetic/starter-examples.ts';

type Props = {
  language: string;
  busy: boolean;
  onLearn: () => void;
  onCampaign: () => void;
  onBlank: () => void;
  onExample: (example: StarterExample) => void;
};
export function StarterModes({ language, busy, onLearn, onCampaign, onBlank, onExample }: Props) {
  const t = starterCopy(language);
  const modes = [
    { id: 'learn', title: t.learn, tip: t.learnTip, action: onLearn },
    { id: 'campaign', title: t.campaign, tip: t.campaignTip, action: onCampaign },
    { id: 'blank', title: t.blank, tip: t.blankTip, action: onBlank },
  ];
  return (
    <section class="starter-modes" aria-labelledby="starter-heading">
      <h2 id="starter-heading">{t.heading}</h2>
      <p>{t.question}</p>
      <div class="starter-mode-grid">
        {modes.map(({ id, title, tip, action }) => (
          <button class="starter-card" data-mode={id} type="button" disabled={busy} onClick={action} key={id}>
            <strong>{title}</strong>
            <span>{tip}</span>
          </button>
        ))}
      </div>
      <h3>{t.examples}</h3>
      <div class="starter-example-grid">
        {starterExamples.map((id) => (
          <button
            class="starter-card starter-example"
            type="button"
            disabled={busy}
            key={id}
            onClick={() => onExample(id)}
          >
            <span class={'starter-illustration starter-illustration-' + id} aria-hidden="true">
              {id === 'gravity' ? '●  ╱  ▰' : id === 'chain' ? '●  ╲  ▱  ▥' : '◉  ──  ⚙'}
            </span>
            <strong>{t[id]}</strong>
            <span>{t[(id + 'Tip') as 'gravityTip' | 'chainTip' | 'circuitTip']}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
