import { Component } from 'preact';
import { fill } from '../../kinetic/i18n/define.ts';
import { partName } from '../../kinetic/part-name.ts';
import { partSuggestionCopy } from '../../kinetic/part-suggestion-copy.ts';
import type { PartSuggestions as Model } from '../../kinetic/part-suggestion-model.ts';

type Option = Model['options'][number];

export class PartSuggestionsMount extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return <div id="part-suggestions" />;
  }
}

export function PartSuggestions({ model, onAction }: { model: Model; onAction: (option: Option) => void }) {
  const copy = partSuggestionCopy();
  return (
    <section class="part-suggestions" aria-labelledby="part-suggestion-title" lang={copy.lang}>
      <p id="part-suggestion-title" aria-live="polite">
        <strong>{partName(model.kind)}</strong> {copy[model.channel]}
      </p>
      {model.options.map((option) => (
        <button
          key={option.action === 'connect' ? option.target : option.kind}
          type="button"
          onClick={() => onAction(option)}
        >
          {fill(option.action === 'connect' && model.channel === 'belt' ? copy.connectBelt : copy[option.action], {
            part: partName(option.kind),
          })}
        </button>
      ))}
    </section>
  );
}
