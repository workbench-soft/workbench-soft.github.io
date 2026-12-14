import { styles, scenes } from './color-correction-style-copy';
import type { DetailedCorrectionChange } from '../engine/color-correction-detailed-changes';
import type { CorrectionCopy, CorrectionLabel } from './color-correction-copy';

function label(copy: CorrectionCopy, key: string) {
  return key
    .split('.')
    .map((part) => copy[part as CorrectionLabel] ?? part)
    .join(' / ');
}

function signed(value: number) {
  return value > 0 ? '+' + String(value) : String(value);
}

export function CorrectionChanges({
  title,
  changes,
  copy,
  expanded,
}: {
  title: string;
  changes: readonly DetailedCorrectionChange[];
  copy: CorrectionCopy;
  expanded?: boolean;
}) {
  return (
    <details open={expanded}>
      <summary>
        {title} ({changes.length})
      </summary>
      {!changes.length ? (
        <p className="guide">{copy.none}</p>
      ) : (
        <dl style={{ marginBlock: 8, display: 'grid', gap: 8 }}>
          {changes.map((change) => (
            <div key={change.key}>
              <dt>{label(copy, change.key)}</dt>
              <dd style={{ marginInlineStart: 0, overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' }}>
                {change.kind === 'number' && change.key === 'photoStyle' ? (
                  copy[styles[change.to]]
                ) : change.kind === 'number' && change.key === 'photoScene' ? (
                  change.to ? (
                    copy[scenes[change.to - 1]]
                  ) : (
                    copy.none
                  )
                ) : change.kind === 'number' ? (
                  <>
                    {copy.before}: {change.from} · {copy.after}: {change.to} ({signed(change.delta)})
                  </>
                ) : (
                  <>
                    {copy.before}: {change.from.map((point) => '(' + point.x + ', ' + point.y + ')').join(' ')}
                    {' · '}
                    {copy.after}: {change.to.map((point) => '(' + point.x + ', ' + point.y + ')').join(' ')}
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </details>
  );
}
