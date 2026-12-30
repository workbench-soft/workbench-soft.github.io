import { h } from 'preact';

type Props = { bytes: number; total: number; lang: string; cancel: string; name: string; onCancel: () => void };
/** Web adapter for the shared App Update pattern. */
export function AppUpdate({ bytes, total, lang, cancel, name, onCancel }: Props) {
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  const mb = (n: number) => number.format(n / 1e6);
  const known = total > 0;
  const value = Math.max(0, bytes);
  const progress = known ? Math.min(100, Math.floor((100 * value) / total)) : undefined;
  return h(
    'article',
    { 'aria-label': name, class: 'wbs-app-update' },
    h(
      'div',
      {},
      h('strong', {}, name),
      h('div', {}, known ? progress + '% · ' + mb(value) + ' / ' + mb(total) + ' MB' : mb(value) + ' MB'),
      h('progress', { 'aria-label': name, max: 100, ...(known ? { value: progress } : {}) }),
    ),
    h('button', { type: 'button', onClick: onCancel }, cancel),
  );
}
