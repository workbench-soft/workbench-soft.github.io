import type { StarterChoice, StarterHintModel } from '../../kinetic/starter-hint-model.ts';
import { starterCopy } from '../../kinetic/starter-copy.ts';
import { starterHintCopy } from '../../kinetic/starter-hint-copy.ts';
import { libraryEntryCopy } from '../../kinetic/library-entry-copy.ts';

type Props = {
  example: StarterChoice;
  language: string;
  model: StarterHintModel;
  onAction: () => void;
  onDismiss: () => void;
};

export function StarterHint({ example, language, model, onAction, onDismiss }: Props) {
  const copy = starterCopy(language);
  const guidance = starterHintCopy(language);
  const parts = libraryEntryCopy(language);
  const title = example === 'blank' ? guidance.blankTitle : copy[example];
  const body = example === 'blank' ? guidance.blankTip : copy[`${example}Tip`];
  return (
    <section class="starter-hint" lang={language} aria-labelledby="starter-hint-title">
      <h2 id="starter-hint-title">{title}</h2>
      <p>{body}</p>
      <output id="starter-hint-reason" aria-live="off" lang="en" hidden={!model.reason}>
        {model.reason}
      </output>
      <div class="starter-hint-actions">
        <button
          id="starter-action"
          type="button"
          class="primary"
          aria-describedby="starter-hint-reason"
          disabled={!model.ready}
          onClick={onAction}
        >
          {model.blank ? parts.addParts : guidance.run}
        </button>
        <button id="starter-dismiss" type="button" onClick={onDismiss}>
          {guidance.dismiss}
        </button>
      </div>
    </section>
  );
}
